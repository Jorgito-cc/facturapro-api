import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import {
  CreateInvoiceDto,
  CreateInvoiceItemDto,
} from './dto/create-invoice.dto';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
  ) {}

  async create(
    createInvoiceDto: CreateInvoiceDto,
    userId?: number,
  ): Promise<Invoice> {
    const taxRate = (createInvoiceDto.taxRate || 13) / 100;

    const invoice = this.invoiceRepository.create({
      ...createInvoiceDto,
      userId: userId, // undefined para prueba gratuita
      issueDate: createInvoiceDto.issueDate
        ? new Date(createInvoiceDto.issueDate)
        : new Date(),
      items: createInvoiceDto.items.map((item: CreateInvoiceItemDto) => ({
        ...item,
        subtotal: item.quantity * item.unitPrice,
      })),
    });

    // Recalcular subtotal en backend
    invoice.subtotal = createInvoiceDto.items.reduce(
      (acc: number, item: CreateInvoiceItemDto) =>
        acc + item.quantity * item.unitPrice,
      0,
    );

    // Usar la tasa de impuesto del DTO o 13% por defecto
    invoice.tax = invoice.subtotal * taxRate;
    invoice.total = invoice.subtotal + invoice.tax;

    return await this.invoiceRepository.save(invoice);
  }

  // Obtener facturas de un usuario específico
  async findByUser(userId: number): Promise<Invoice[]> {
    return await this.invoiceRepository.find({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  // Obtener todas las facturas (admin)
  async findAll(): Promise<Invoice[]> {
    return await this.invoiceRepository.find({
      relations: ['items', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id },
      relations: ['items'],
    });

    if (!invoice) {
      throw new NotFoundException(`Factura con ID ${id} no encontrada`);
    }

    return invoice;
  }

  // Verificar que la factura pertenece al usuario
  async findOneByUser(id: number, userId: number): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, userId },
      relations: ['items'],
    });

    if (!invoice) {
      throw new NotFoundException(`Factura no encontrada`);
    }

    return invoice;
  }

  // Eliminar factura por ID verificando propiedad o rol admin
  async remove(id: number, userId: number, isAdmin: boolean = false): Promise<void> {
    const invoice = isAdmin
      ? await this.findOne(id)
      : await this.findOneByUser(id, userId);

    await this.invoiceRepository.remove(invoice);
  }

  // Estadísticas para admin
  async getStats(): Promise<any> {
    const totalInvoices = await this.invoiceRepository.count();

    // Contar por tipo de plantilla
    const templateStats = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('invoice.templateType', 'templateType')
      .addSelect('COUNT(*)', 'count')
      .groupBy('invoice.templateType')
      .getRawMany();

    // Total facturado
    const totalAmount = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.total)', 'total')
      .getRawOne();

    // Facturas por mes (últimos 6 meses)
    const monthlyStats = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select("TO_CHAR(invoice.createdAt, 'YYYY-MM')", 'month')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(invoice.total)', 'total')
      .where("invoice.createdAt >= NOW() - INTERVAL '6 months'")
      .groupBy("TO_CHAR(invoice.createdAt, 'YYYY-MM')")
      .orderBy('month', 'DESC')
      .getRawMany();

    return {
      totalInvoices,
      templateStats,
      totalAmount: totalAmount?.total || 0,
      monthlyStats,
    };
  }

  async generatePdfHtml(id: number): Promise<string> {
    const invoice = await this.findOne(id);

    const itemsHtml = invoice.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e0e0e0;">${item.description}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: right;">$${Number(item.unitPrice).toFixed(2)}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e0e0e0; text-align: right;">$${Number(item.subtotal).toFixed(2)}</td>
        </tr>
      `,
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: 'Segoe UI', Arial, sans-serif; 
              padding: 40px; 
              color: #333;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              min-height: 100vh;
            }
            .invoice-container {
              max-width: 800px;
              margin: 0 auto;
              background: white;
              padding: 40px;
              border-radius: 16px;
              box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            }
            .header { 
              display: flex; 
              justify-content: space-between; 
              align-items: center;
              margin-bottom: 40px;
              padding-bottom: 20px;
              border-bottom: 3px solid #667eea;
            }
            .logo { 
              font-size: 32px; 
              font-weight: bold; 
              color: #667eea;
            }
            .invoice-number {
              font-size: 14px;
              color: #666;
            }
            .client-info {
              background: #f8f9ff;
              padding: 20px;
              border-radius: 8px;
              margin-bottom: 30px;
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 20px 0;
            }
            th { 
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 15px 12px;
              text-align: left;
            }
            th:last-child, th:nth-child(3), th:nth-child(2) {
              text-align: center;
            }
            .totals {
              margin-top: 30px;
              text-align: right;
            }
            .total-row {
              display: flex;
              justify-content: flex-end;
              padding: 8px 0;
            }
            .total-label {
              width: 120px;
              text-align: right;
              padding-right: 20px;
              color: #666;
            }
            .total-value {
              width: 100px;
              text-align: right;
              font-weight: 500;
            }
            .grand-total {
              font-size: 24px;
              color: #667eea;
              font-weight: bold;
              border-top: 2px solid #667eea;
              padding-top: 15px;
              margin-top: 10px;
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="header">
              <div class="logo">FACTURA</div>
              <div>
                <div class="invoice-number">${invoice.invoiceNumber}</div>
                <div>Fecha: ${new Date(invoice.issueDate).toLocaleDateString('es-ES')}</div>
              </div>
            </div>
            
            <div class="client-info">
              <h3 style="margin: 0 0 10px 0; color: #667eea;">Cliente</h3>
              <p style="margin: 5px 0;"><strong>${invoice.customerName}</strong></p>
              <p style="margin: 5px 0;">NIT: ${invoice.customerNit}</p>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Descripción</th>
                  <th>Cantidad</th>
                  <th>Precio Unit.</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div class="totals">
              <div class="total-row">
                <span class="total-label">Subtotal:</span>
                <span class="total-value">$${Number(invoice.subtotal).toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span class="total-label">IVA (13%):</span>
                <span class="total-value">$${Number(invoice.tax).toFixed(2)}</span>
              </div>
              <div class="total-row grand-total">
                <span class="total-label">TOTAL:</span>
                <span class="total-value">$${Number(invoice.total).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}
