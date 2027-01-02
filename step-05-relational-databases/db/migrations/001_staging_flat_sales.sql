CREATE SCHEMA IF NOT EXISTS staging;

CREATE TABLE IF NOT EXISTS staging.flat_sales (
  row_id SERIAL PRIMARY KEY,
  org_id TEXT NOT NULL,
  order_id TEXT NOT NULL,
  order_date DATE NOT NULL,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_city TEXT NOT NULL,
  product_name TEXT NOT NULL,
  category_name TEXT NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL,
  quantity INTEGER NOT NULL
);

INSERT INTO staging.flat_sales (
  org_id, order_id, order_date,
  customer_id, customer_name, customer_email, customer_city,
  product_name, category_name, unit_price, quantity
) VALUES
  -- Q1 2026
  ('org-demo', 'ORD-1001', '2026-01-08', 'CUST-01', 'Amina Tariq', 'amina@northstar.pk', 'Karachi', 'Ergonomic Chair', 'Furniture', 240.00, 2),
  ('org-demo', 'ORD-1001', '2026-01-08', 'CUST-01', 'Amina Tariq', 'amina@northstar.pk', 'Karachi', 'USB-C Hub', 'Accessories', 45.00, 3),
  ('org-demo', 'ORD-1002', '2026-01-19', 'CUST-02', 'Bilal Khan', 'bilal@crescent.io', 'Lahore', 'Mechanical Keyboard', 'Peripherals', 110.00, 4),
  ('org-demo', 'ORD-1003', '2026-02-05', 'CUST-03', 'Sara Malik', 'sara@indus.co', 'Islamabad', '27-inch 4K Monitor', 'Displays', 380.00, 2),
  ('org-demo', 'ORD-1004', '2026-02-14', 'CUST-04', 'Omar Farooq', 'omar@atlas.pk', 'Karachi', 'Wireless Mouse, Desk Mat', 'Peripherals', 55.00, 5),
  ('org-demo', 'ORD-1005', '2026-03-03', 'CUST-05', 'Hina Raza', 'hina@horizon.pk', 'Lahore', 'Standing Desk', 'Furniture', 420.00, 1),
  ('org-demo', 'ORD-1005', '2026-03-03', 'CUST-05', 'Hina Raza', 'hina@horizon.pk', 'Lahore', 'Cable Tray', 'Furniture', 30.00, 1),
  ('org-demo', 'ORD-1006', '2026-03-22', 'CUST-01', 'Amina Tariq', 'amina@northstar.pk', 'Karachi', 'Laptop Stand', 'Accessories', 38.00, 6),

  -- Q2 2026
  ('org-demo', 'ORD-1007', '2026-04-07', 'CUST-06', 'Zainab Ali', 'zainab@beacon.pk', 'Multan', 'Noise-Canceling Headset', 'Audio', 150.00, 3),
  ('org-demo', 'ORD-1008', '2026-04-18', 'CUST-02', 'Bilal Khan', 'bilal@crescent.io', 'Lahore', 'USB-C Hub', 'Accessories', 45.00, 5),
  ('org-demo', 'ORD-1009', '2026-05-09', 'CUST-03', 'Sara Malik', 'sara@indus.co', 'Islamabad', 'Ergonomic Chair', 'Furniture', 240.00, 3),
  ('org-demo', 'ORD-1010', '2026-05-24', 'CUST-07', 'Usman Sheikh', 'usman@meridian.pk', 'Faisalabad', 'Webcam HD', 'Peripherals', 68.00, 4),
  ('org-demo', 'ORD-1011', '2026-06-04', 'CUST-04', 'Omar Farooq', 'omar@atlas.pk', 'Karachi', '27-inch 4K Monitor', 'Displays', 380.00, 1),
  ('org-demo', 'ORD-1012', '2026-06-21', 'CUST-08', 'Nadia Iqbal', 'nadia@vertex.pk', 'Rawalpindi', 'Mechanical Keyboard, Wrist Rest', 'Peripherals', 128.00, 2),

  -- Q3 2026 (note: CUST-01 moved to Islamabad, creating a city mismatch with Q1/Q2)
  ('org-demo', 'ORD-1013', '2026-07-06', 'CUST-01', 'Amina Tariq', 'amina@northstar.pk', 'Islamabad', '27-inch 4K Monitor', 'Displays', 380.00, 3),
  ('org-demo', 'ORD-1014', '2026-07-19', 'CUST-05', 'Hina Raza', 'hina@horizon.pk', 'Lahore', 'Wireless Mouse', 'Peripherals', 35.00, 8),
  ('org-demo', 'ORD-1015', '2026-08-03', 'CUST-06', 'Zainab Ali', 'zainab@beacon.pk', 'Multan', 'Laptop Stand', 'Accessories', 38.00, 4),
  ('org-demo', 'ORD-1016', '2026-08-17', 'CUST-02', 'Bilal Khan', 'bilal@crescent.io', 'Lahore', 'Standing Desk', 'Furniture', 420.00, 2),
  ('org-demo', 'ORD-1017', '2026-09-05', 'CUST-03', 'Sara Malik', 'sara@indus.co', 'Islamabad', 'Noise-Canceling Headset', 'Audio', 150.00, 4),
  ('org-demo', 'ORD-1018', '2026-09-25', 'CUST-07', 'Usman Sheikh', 'usman@meridian.pk', 'Faisalabad', 'USB-C Hub, HDMI Adapter', 'Accessories', 62.00, 3),

  -- Q4 2026
  ('org-demo', 'ORD-1019', '2026-10-10', 'CUST-01', 'Amina Tariq', 'amina@northstar.pk', 'Islamabad', 'Mechanical Keyboard', 'Peripherals', 110.00, 5),
  ('org-demo', 'ORD-1020', '2026-10-28', 'CUST-04', 'Omar Farooq', 'omar@atlas.pk', 'Karachi', 'Ergonomic Chair', 'Furniture', 240.00, 4),
  ('org-demo', 'ORD-1021', '2026-11-12', 'CUST-08', 'Nadia Iqbal', 'nadia@vertex.pk', 'Rawalpindi', 'Webcam HD', 'Peripherals', 68.00, 6),
  ('org-demo', 'ORD-1022', '2026-11-29', 'CUST-05', 'Hina Raza', 'hina@horizon.pk', 'Lahore', '27-inch 4K Monitor', 'Displays', 380.00, 2),
  ('org-demo', 'ORD-1023', '2026-12-11', 'CUST-02', 'Bilal Khan', 'bilal@crescent.io', 'Lahore', 'Noise-Canceling Headset', 'Audio', 150.00, 3),
  ('org-demo', 'ORD-1024', '2026-12-22', 'CUST-06', 'Zainab Ali', 'zainab@beacon.pk', 'Multan', 'Ergonomic Chair', 'Furniture', 240.00, 2);
