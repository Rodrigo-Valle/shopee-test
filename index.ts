import { orderList } from './orders.js';
import z from 'zod';

type Order = {
  "order_id": string,
  "customer_id": string,
  "customer_name": string,
  "customer_email": string,
  "region": string,
  "order_date": string,
  "status": string,
  "payment_method": string,
  "items": OrderItem[],
  "subtotal": number,
  "shipping_cost": number,
  "tax": number,
  "total": number
}

type OrderItem = {
  "product_name": string,
  "category": string,
  "unit_price": number,
  "quantity": number
}

const zodSchema = z.object({
  order_id: z.string(),
  customer_id: z.string(),
  customer_name: z.string(),
  customer_email: z.string().email(),
  region: z.string(),
  order_date: z.coerce.date(),
  status: z.string(),
  payment_method: z.string(),
  items: z.array(z.object({
    product_name: z.string(),
    category: z.string(),
    unit_price: z.number().positive(),
    quantity: z.number().positive().int()
  })),
  subtotal: z.number().positive(),
  shipping_cost: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().positive()
})

const main = () => {
  const categoryTotalMap = new Map<string, { total: number }>();
  const customerTotalMap = new Map<string, { total: number, name: string, email: string }>();

  for (const order of orderList as Order[]) {
    const result = zodSchema.safeParse(order);
    if (!result.success) {
      console.error(`Pedido com problema identificado: ${order.order_id}`);
      continue;
    }

    const customerTotals = customerTotalMap.get(order.customer_id);

    if (customerTotals) {
      customerTotals.total += order.total;
    } else {
      customerTotalMap.set(order.customer_id, { total: order.total, name: order.customer_name, email: order.customer_email });
    }

    for (const item of order.items) {
      const categoryTotals = categoryTotalMap.get(item.category);

      if (categoryTotals) {
        categoryTotals.total += item.unit_price * item.quantity;
        continue;
      }

      categoryTotalMap.set(item.category, { total: item.unit_price * item.quantity });
    }
  }

  console.log('Total de vendas por categoria:');
  for (const [category, { total }] of categoryTotalMap.entries()) {
    console.log(`${category}: R$ ${total.toFixed(2)}`);
  }

  const highestSpenders = Array.from(customerTotalMap.values()).sort((a, b) => b.total - a.total).slice(0, 3);

  console.log('\nTotal gasto por cliente:');
  for (const spender of highestSpenders) {
    console.log(`${spender.name} (${spender.email}): R$ ${spender.total.toFixed(2)}`);
  }
}

main()

