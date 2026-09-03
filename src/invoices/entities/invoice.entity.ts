import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { InvoiceItem } from './invoice-item.entity';
import { User } from '../../users/entities/user.entity';

/*
  Esta entidad representa la tabla "invoices" en PostgreSQL.
  Cada instancia de esta clase es un registro en la base de datos.
*/

@Entity()
export class Invoice {
  // Clave primaria autoincremental
  @PrimaryGeneratedColumn()
  id: number;

  // Número de factura (ej: FAC-0001)
  @Column({ nullable: true })
  invoiceNumber: string;

  // Nombre del cliente
  @Column({ nullable: true })
  customerName: string;

  // NIT o identificación fiscal
  @Column({ nullable: true })
  customerNit: string;

  // Fecha de emisión
  @Column({ nullable: true })
  issueDate: Date;

  // Subtotal antes de impuestos
  @Column('decimal', { default: 0 })
  subtotal: number;

  // Impuesto calculado (ej: 13%)
  @Column('decimal', { default: 0 })
  tax: number;

  // Total final
  @Column('decimal', { default: 0 })
  total: number;

  // Estado de la factura
  @Column({ default: 'PENDING' })
  status: string;

  // Datos de la empresa
  @Column({ nullable: true })
  companyName: string;

  @Column({ nullable: true })
  ownerName: string;

  @Column({ nullable: true })
  slogan: string;

  @Column({ nullable: true })
  companyPhone: string;

  @Column({ nullable: true })
  companyEmail: string;

  @Column({ nullable: true })
  companyAddress: string;

  @Column({ nullable: true })
  website: string;

  // Datos adicionales del cliente
  @Column({ nullable: true })
  customerAddress: string;

  @Column({ nullable: true })
  customerPhone: string;

  // Tasa de impuesto
  @Column('decimal', { nullable: true, default: 13 })
  taxRate: number;

  // Datos de pago
  @Column({ nullable: true })
  paymentMethod: string;

  @Column({ nullable: true })
  bankName: string;

  @Column({ nullable: true })
  accountNumber: string;

  // Notas adicionales
  @Column({ type: 'text', nullable: true })
  notes: string;

  // Tipo de plantilla usada
  @Column({ nullable: true })
  templateType: string;

  // Moneda / Divisa
  @Column({ nullable: true, default: 'Bs' })
  currency: string;

  // Fecha de creación
  @CreateDateColumn()
  createdAt: Date;

  // Relación con User (puede ser null para prueba gratuita)
  @ManyToOne(() => User, (user) => user.invoices, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  userId: number;

  /*
    Relación 1:N
    Una factura puede tener muchos items.
    cascade:true permite guardar los items automáticamente
    cuando se guarda la factura.
  */
  @OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: true })
  items: InvoiceItem[];
}
