import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Invoice } from './invoice.entity';

/*
  Representa cada producto o línea dentro de una factura.
*/

@Entity()
export class InvoiceItem {
  // Clave primaria
  @PrimaryGeneratedColumn()
  id: number;

  // Descripción del producto o servicio
  @Column()
  description: string;

  // Cantidad
  @Column()
  quantity: number;

  // Precio unitario
  @Column('decimal')
  unitPrice: number;

  // Subtotal (quantity * unitPrice)
  @Column('decimal')
  subtotal: number;

  /*
    Relación ManyToOne:
    Muchos items pertenecen a una factura.
  */
  @ManyToOne(() => Invoice, (invoice) => invoice.items)
  invoice: Invoice;
}
