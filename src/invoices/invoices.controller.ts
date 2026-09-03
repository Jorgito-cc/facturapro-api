import {
  Controller,
  Post,
  Body,
  Get,
  Delete,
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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('Invoices')
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  // Crear factura SIN autenticación (prueba gratuita - no se guarda historial)
  @Post('guest')
  @ApiOperation({ summary: 'Calcular/procesar cotización en modo invitado (Prueba Gratuita)' })
  @ApiResponse({ status: 201, description: 'Cotización procesada sin almacenar en base de datos.' })
  async createGuest(@Body() createInvoiceDto: CreateInvoiceDto) {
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
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Crear y guardar una nueva factura/cotización en el historial' })
  @ApiResponse({ status: 201, description: 'Factura guardada exitosamente.' })
  @ApiResponse({ status: 401, description: 'No autorizado.' })
  async create(@Body() createInvoiceDto: CreateInvoiceDto, @Request() req) {
    return this.invoicesService.create(createInvoiceDto, req.user.sub);
  }

  // Obtener facturas del usuario actual
  @Get('my-invoices')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Listar todas las facturas del usuario autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de facturas del usuario.' })
  @ApiResponse({ status: 401, description: 'No autorizado.' })
  async findMyInvoices(@Request() req) {
    return this.invoicesService.findByUser(req.user.sub);
  }

  // Obtener estadísticas (solo admin)
  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Obtener estadísticas de facturas (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Estadísticas de facturas totales, montos e ingresos.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Requiere rol de administrador.' })
  async getStats() {
    return this.invoicesService.getStats();
  }

  // Obtener todas las facturas (solo admin)
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Listar todas las facturas del sistema (Solo Admin)' })
  @ApiResponse({ status: 200, description: 'Lista de todas las facturas globales.' })
  @ApiResponse({ status: 403, description: 'Prohibido - Requiere rol de administrador.' })
  async findAll() {
    return this.invoicesService.findAll();
  }

  // Obtener factura específica del usuario
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Consultar una factura por ID' })
  @ApiResponse({ status: 200, description: 'Datos detallados de la factura.' })
  @ApiResponse({ status: 404, description: 'Factura no encontrada.' })
  async findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    if (req.user.role === 'admin') {
      return this.invoicesService.findOne(id);
    }
    return this.invoicesService.findOneByUser(id, req.user.sub);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Eliminar una factura del historial' })
  @ApiResponse({ status: 200, description: 'Factura eliminada correctamente.' })
  @ApiResponse({ status: 404, description: 'Factura no encontrada.' })
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    const isAdmin = req.user.role === 'admin';
    await this.invoicesService.remove(id, req.user.sub, isAdmin);
    return { message: 'Factura eliminada correctamente' };
  }

  @Get(':id/pdf-html')
  @ApiOperation({ summary: 'Generar HTML formateado para PDF de la factura' })
  @ApiResponse({ status: 200, description: 'HTML renderizado de la factura.' })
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
