import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Res,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  // Crear factura SIN autenticación (prueba gratuita - no se guarda historial)
  @Post('guest')
  async createGuest(@Body() createInvoiceDto: CreateInvoiceDto) {
    // Para invitados, no guardamos en DB, solo retornamos datos procesados
    return {
      message: 'Factura generada (modo prueba - no guardada)',
      data: {
        ...createInvoiceDto,
        subtotal: createInvoiceDto.items.reduce(
          (acc, item) => acc + item.quantity * item.unitPrice,
          0,
        ),
      },
    };
  }

  // Crear factura CON autenticación (usuario registrado)
  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createInvoiceDto: CreateInvoiceDto, @Request() req) {
    return this.invoicesService.create(createInvoiceDto, req.user.sub);
  }

  // Obtener facturas del usuario actual
  @Get('my-invoices')
  @UseGuards(JwtAuthGuard)
  async findMyInvoices(@Request() req) {
    return this.invoicesService.findByUser(req.user.sub);
  }

  // Obtener estadísticas (solo admin)
  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getStats() {
    return this.invoicesService.getStats();
  }

  // Obtener todas las facturas (solo admin)
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async findAll() {
    return this.invoicesService.findAll();
  }

  // Obtener factura específica del usuario
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    // Si es admin, puede ver cualquier factura
    if (req.user.role === 'admin') {
      return this.invoicesService.findOne(id);
    }
    // Usuario normal solo puede ver sus propias facturas
    return this.invoicesService.findOneByUser(id, req.user.sub);
  }

  @Get(':id/pdf-html')
  async getPdfHtml(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const html = await this.invoicesService.generatePdfHtml(id);

    res.set({
      'Content-Type': 'text/html',
    });

    res.send(html);
  }
}
