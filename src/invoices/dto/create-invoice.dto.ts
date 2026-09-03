import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsDateString,
  IsArray,
  ValidateNested,
  IsNumber,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceItemDto {
  @ApiProperty({
    example: 'Desarrollo de aplicación web React + NestJS',
    description: 'Descripción del ítem o servicio',
  })
  @IsString()
  description: string;

  @ApiProperty({
    example: 2,
    description: 'Cantidad',
  })
  @IsNumber()
  quantity: number;

  @ApiProperty({
    example: 1500,
    description: 'Precio unitario en la moneda seleccionada',
  })
  @IsNumber()
  unitPrice: number;
}

export class CreateInvoiceDto {
  @ApiPropertyOptional({
    example: 'COT-001',
    description: 'Número de cotización o factura (opcional)',
  })
  @IsString()
  @IsOptional()
  invoiceNumber?: string;

  @ApiPropertyOptional({
    example: 'Constructora del Sur S.R.L.',
    description: 'Nombre del cliente',
  })
  @IsString()
  @IsOptional()
  customerName?: string;

  @ApiPropertyOptional({
    example: '1029384019',
    description: 'NIT o documento de identificación del cliente',
  })
  @IsString()
  @IsOptional()
  customerNit?: string;

  @ApiPropertyOptional({
    example: '2026-09-03',
    description: 'Fecha de emisión en formato YYYY-MM-DD',
  })
  @IsDateString()
  @IsOptional()
  issueDate?: string;

  @ApiProperty({
    type: [CreateInvoiceItemDto],
    description: 'Lista de ítems de la cotización o factura',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items: CreateInvoiceItemDto[];

  // Campos adicionales opcionales
  @ApiPropertyOptional({ example: 'FacturaPro Services', description: 'Nombre de la empresa emisora' })
  @IsString()
  @IsOptional()
  companyName?: string;

  @ApiPropertyOptional({ example: 'Ing. Carlos Mendoza', description: 'Nombre del propietario o emisor' })
  @IsString()
  @IsOptional()
  ownerName?: string;

  @ApiPropertyOptional({ example: 'Soluciones Tecnológicas Integrales', description: 'Eslogan de la empresa' })
  @IsString()
  @IsOptional()
  slogan?: string;

  @ApiPropertyOptional({ example: '+591 71234567', description: 'Teléfono de la empresa' })
  @IsString()
  @IsOptional()
  companyPhone?: string;

  @ApiPropertyOptional({ example: 'contacto@facturapro.com', description: 'Email de la empresa' })
  @IsString()
  @IsOptional()
  companyEmail?: string;

  @ApiPropertyOptional({ example: 'Av. Principal #456, La Paz', description: 'Dirección de la empresa' })
  @IsString()
  @IsOptional()
  companyAddress?: string;

  @ApiPropertyOptional({ example: 'www.facturapro.com', description: 'Sitio web' })
  @IsString()
  @IsOptional()
  website?: string;

  @ApiPropertyOptional({ example: 'Calle Comercio #789', description: 'Dirección del cliente' })
  @IsString()
  @IsOptional()
  customerAddress?: string;

  @ApiPropertyOptional({ example: '+591 79876543', description: 'Teléfono del cliente' })
  @IsString()
  @IsOptional()
  customerPhone?: string;

  @ApiPropertyOptional({ example: 13, description: 'Porcentaje de impuesto / IVA (0 a 100)' })
  @IsNumber()
  @IsOptional()
  taxRate?: number;

  @ApiPropertyOptional({ example: 'Transferencia Bancaria', description: 'Método de pago acordado' })
  @IsString()
  @IsOptional()
  paymentMethod?: string;

  @ApiPropertyOptional({ example: 'Banco Nacional', description: 'Nombre de la entidad bancaria' })
  @IsString()
  @IsOptional()
  bankName?: string;

  @ApiPropertyOptional({ example: '123-4567890-1-23', description: 'Número de cuenta bancaria' })
  @IsString()
  @IsOptional()
  accountNumber?: string;

  @ApiPropertyOptional({ example: 'Validez de la oferta: 15 días calendario.', description: 'Notas o términos adicionales' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ example: 'clasica', description: 'Identificador de la plantilla de diseño elegida' })
  @IsString()
  @IsOptional()
  templateType?: string;

  @ApiPropertyOptional({ example: 'BOB', description: 'Código de moneda (BOB, USD, EUR, etc.)' })
  @IsString()
  @IsOptional()
  currency?: string;
}
