Lesson 5: SQL Basics
1. What is SQL?
SQL (Structured Query Language) is a language used to communicate with databases.

You use SQL to:
- Read data from databases.
- Filter specific records.
- Combine information from different tables.
- Calculate totals and averages.
- Group records for reporting and analysis.
For example, your Odoo database contains customers, sales orders, invoices and products. SQL helps you retrieve and analyze this information.
2. Understand the two database tables
Imagine you have two tables: customers and orders.

Table 1: customers
id	name
1	Karachi Foods
2	Lahore Traders

Table 2: orders
id	customer_id	total
10	1	300
11	1	200
12	2	50

Understand their relationship:
- customers stores customer information.
- orders stores customer orders.
- customers.id identifies each customer.
- orders.customer_id identifies which customer placed each order.
How the tables are connected
customers
- ID: 1 → Karachi Foods
- ID: 2 → Lahore Traders

customers.id = orders.customer_id

orders
- Order 10 → Customer 1 → 300
- Order 11 → Customer 1 → 200
- Order 12 → Customer 2 → 50


3. Understand the important SQL concepts
A. SELECT — Choose which information you want
SELECT name
FROM customers;


Meaning: Show customer names.

Result:
name
Karachi Foods
Lahore Traders

B. WHERE — Filter records
SELECT *
FROM orders
WHERE total > 100;


Meaning: Show only orders where the total is greater than 100.

Result:
id	customer_id	total
10	1	300
11	1	200

Order 12 is excluded because its total is only 50.
C. JOIN — Connect two tables
SELECT c.name, o.total
FROM customers c
JOIN orders o
ON o.customer_id = c.id;


Meaning:

Combine customer information with their orders.

Here:
- c is an alias for customers.
- o is an alias for orders.
- ON specifies how the two tables are connected.
Result:
name	total
Karachi Foods	300
Karachi Foods	200
Lahore Traders	50

D. GROUP BY — Group records together
SELECT customer_id, SUM(total)
FROM orders
GROUP BY customer_id;


Meaning:

Group orders by customer and calculate each customer's total sales.

Result:
customer_id	SUM(total)
1	500
2	50

Notice that two orders belonging to Karachi Foods are combined into one total.
E. SUM — Calculate the total
SUM() is an aggregate function.

For example:
SELECT SUM(total)
FROM orders;


Result:
550


It adds all order totals: 300 + 200 + 50.

4. Primary Key vs Foreign Key
This is one of the most important concepts in SQL.
Primary Key (PK)
customers.id

Uniquely identifies each customer.

Example: Customer ID 1 identifies Karachi Foods. No other customer can have the same primary key.


Foreign Key (FK)
orders.customer_id

Connects an order to a customer in another table.

Example: customer_id = 1 means the order belongs to Karachi Foods.


Remember:
- Primary Key = Identifies a record uniquely.
- Foreign Key = Connects records between tables.
5. Understand the complete SQL query
Now let's examine the exact query from your lesson.
SELECT
    c.name,
    SUM(o.total) AS sales
FROM customers c
JOIN orders o
    ON o.customer_id = c.id
WHERE o.total > 100
GROUP BY c.name;


Let's understand it line by line.
SQL expression	Meaning
SELECT c.name	Display customer names.
SUM(o.total)	Calculate total sales.
AS sales	Give the calculated column the name sales.
FROM customers c	Start with the customers table.
JOIN orders o	Connect the orders table.
ON o.customer_id = c.id	Match orders with their customers.
WHERE o.total > 100	Include only orders greater than 100.
GROUP BY c.name	Combine orders belonging to the same customer.

What happens when SQL executes this query?
Step 1: JOIN

Connect the two tables.
Customer	Order Total
Karachi Foods	300
Karachi Foods	200
Lahore Traders	50

Step 2: WHERE

Keep only orders greater than 100.
Customer	Order Total
Karachi Foods	300
Karachi Foods	200

Lahore Traders is excluded because its order is 50.

Step 3: GROUP BY

Group the remaining orders by customer.
Customer	Orders
Karachi Foods	300, 200

Step 4: SUM

Calculate the total for each customer.
Correct SQL result
name	sales
Karachi Foods	500

500
Total qualifying sales for Karachi Foods.

Final Answer: Karachi Foods — 500

Lahore Traders does not appear because its order does not satisfy the WHERE condition.

6. SQL execution order
An important technical point: SQL is written in one order, but its logical processing order is different.
Execution order	SQL clause	Purpose
1	FROM	Select the starting table.
2	JOIN / ON	Connect related tables.
3	WHERE	Filter records.
4	GROUP BY	Group records.
5	SELECT	Choose output columns and calculate values.

This helps you understand why SQL first connects and filters the records before calculating grouped results.