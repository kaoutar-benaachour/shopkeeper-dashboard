export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface Sale {
  id: string;
  date: string;
  productId: string;
  productName: string;
  quantity: number;
  total: number;
  customer: string;
}

export const initialProducts: Product[] = [
  { id: "PRD-001", name: "Atlas Ceramic Mug", category: "Home & living", price: 145, stock: 28 },
  { id: "PRD-002", name: "Palm Woven Basket", category: "Home & living", price: 320, stock: 4 },
  { id: "PRD-003", name: "Argan Hand Cream", category: "Beauty", price: 95, stock: 42 },
  { id: "PRD-004", name: "Rif Mountain Honey", category: "Pantry", price: 180, stock: 0 },
  { id: "PRD-005", name: "Zellige Coaster Set", category: "Home & living", price: 210, stock: 3 },
  { id: "PRD-006", name: "Cedarwood Candle", category: "Home & living", price: 165, stock: 17 },
  { id: "PRD-007", name: "Atlas Linen Tote", category: "Accessories", price: 240, stock: 12 },
  { id: "PRD-008", name: "Orange Blossom Soap", category: "Beauty", price: 55, stock: 36 },
  { id: "PRD-009", name: "Hand-painted Bowl", category: "Home & living", price: 275, stock: 6 },
  { id: "PRD-010", name: "Saffron Tea Blend", category: "Pantry", price: 125, stock: 2 },
];

export const mockSales: Sale[] = [
  { id: "SAL-101", date: "2026-11-09T14:42:00", productId: "PRD-001", productName: "Atlas Ceramic Mug", quantity: 2, total: 290, customer: "Salma B." },
  { id: "SAL-102", date: "2026-11-09T12:18:00", productId: "PRD-007", productName: "Atlas Linen Tote", quantity: 1, total: 240, customer: "Youssef A." },
  { id: "SAL-103", date: "2026-11-08T17:05:00", productId: "PRD-003", productName: "Argan Hand Cream", quantity: 3, total: 285, customer: "Nadia R." },
  { id: "SAL-104", date: "2026-11-08T15:31:00", productId: "PRD-006", productName: "Cedarwood Candle", quantity: 1, total: 165, customer: "Omar L." },
  { id: "SAL-105", date: "2026-11-07T11:22:00", productId: "PRD-005", productName: "Zellige Coaster Set", quantity: 2, total: 420, customer: "Amal T." },
  { id: "SAL-106", date: "2026-11-07T10:14:00", productId: "PRD-008", productName: "Orange Blossom Soap", quantity: 4, total: 220, customer: "Karim M." },
  { id: "SAL-107", date: "2026-11-06T16:48:00", productId: "PRD-002", productName: "Palm Woven Basket", quantity: 1, total: 320, customer: "Imane E." },
  { id: "SAL-108", date: "2026-11-06T12:03:00", productId: "PRD-009", productName: "Hand-painted Bowl", quantity: 1, total: 275, customer: "Hassan D." },
  { id: "SAL-109", date: "2026-11-05T15:36:00", productId: "PRD-010", productName: "Saffron Tea Blend", quantity: 2, total: 250, customer: "Meryem K." },
  { id: "SAL-110", date: "2026-11-05T11:54:00", productId: "PRD-001", productName: "Atlas Ceramic Mug", quantity: 1, total: 145, customer: "Rachid F." },
  { id: "SAL-111", date: "2026-11-04T16:21:00", productId: "PRD-003", productName: "Argan Hand Cream", quantity: 2, total: 190, customer: "Lina S." },
  { id: "SAL-112", date: "2026-11-04T09:45:00", productId: "PRD-007", productName: "Atlas Linen Tote", quantity: 1, total: 240, customer: "Sofia H." },
  { id: "SAL-113", date: "2026-11-03T13:17:00", productId: "PRD-006", productName: "Cedarwood Candle", quantity: 2, total: 330, customer: "Mehdi O." },
  { id: "SAL-114", date: "2026-11-02T10:32:00", productId: "PRD-008", productName: "Orange Blossom Soap", quantity: 2, total: 110, customer: "Sara N." },
  { id: "SAL-115", date: "2026-11-01T17:40:00", productId: "PRD-004", productName: "Rif Mountain Honey", quantity: 1, total: 180, customer: "Anas Z." },
  { id: "SAL-116", date: "2026-10-31T12:51:00", productId: "PRD-001", productName: "Atlas Ceramic Mug", quantity: 3, total: 435, customer: "Khadija A." },
  { id: "SAL-117", date: "2026-10-30T15:02:00", productId: "PRD-009", productName: "Hand-painted Bowl", quantity: 1, total: 275, customer: "Ayoub B." },
  { id: "SAL-118", date: "2026-10-29T11:19:00", productId: "PRD-005", productName: "Zellige Coaster Set", quantity: 1, total: 210, customer: "Dounia C." },
  { id: "SAL-119", date: "2026-10-28T16:11:00", productId: "PRD-003", productName: "Argan Hand Cream", quantity: 1, total: 95, customer: "Bilal G." },
  { id: "SAL-120", date: "2026-10-27T14:09:00", productId: "PRD-010", productName: "Saffron Tea Blend", quantity: 2, total: 250, customer: "Hiba W." },
  { id: "SAL-121", date: "2026-10-26T10:35:00", productId: "PRD-002", productName: "Palm Woven Basket", quantity: 1, total: 320, customer: "Nabil J." },
  { id: "SAL-122", date: "2026-10-25T13:26:00", productId: "PRD-006", productName: "Cedarwood Candle", quantity: 1, total: 165, customer: "Mina Q." },
];

export const salesChartData = [
  { date: "Oct 11", sales: 420 }, { date: "Oct 12", sales: 680 }, { date: "Oct 13", sales: 510 },
  { date: "Oct 14", sales: 920 }, { date: "Oct 15", sales: 740 }, { date: "Oct 16", sales: 1160 },
  { date: "Oct 17", sales: 840 }, { date: "Oct 18", sales: 1320 }, { date: "Oct 19", sales: 980 },
  { date: "Oct 20", sales: 1460 }, { date: "Oct 21", sales: 1120 }, { date: "Oct 22", sales: 1710 },
  { date: "Oct 23", sales: 1280 }, { date: "Oct 24", sales: 1580 }, { date: "Oct 25", sales: 1040 },
  { date: "Oct 26", sales: 1860 }, { date: "Oct 27", sales: 1420 }, { date: "Oct 28", sales: 2180 },
  { date: "Oct 29", sales: 1640 }, { date: "Oct 30", sales: 1960 }, { date: "Oct 31", sales: 1540 },
  { date: "Nov 1", sales: 2340 }, { date: "Nov 2", sales: 1780 }, { date: "Nov 3", sales: 2560 },
  { date: "Nov 4", sales: 2040 }, { date: "Nov 5", sales: 2820 }, { date: "Nov 6", sales: 2260 },
  { date: "Nov 7", sales: 3140 }, { date: "Nov 8", sales: 2480 }, { date: "Nov 9", sales: 3560 },
];

export const categoryOptions = ["Accessories", "Beauty", "Home & living", "Pantry"];