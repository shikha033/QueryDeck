<div align="center">

<img src="frontend/src/assets/brand/logo-full-light.svg" alt="QueryDeck" width="320" />

### Design databases. Build SQL visually. Run it safely.

A visual database and SQL workspace for developers and students.
Design schemas, build queries without typing SQL, run them on sample data, and keep everything organised.

[Installation](docs/INSTALLATION.md) · [Features](docs/FEATURES.md) · [API reference](docs/API.md)

</div>

---

## Why QueryDeck

Learning SQL usually means memorising syntax before you can see what a query does. QueryDeck flips that around:

- **Design first.** Create databases, tables, typed columns, primary keys and foreign keys, and see the whole schema as a tree.
- **Build visually.** Choose a table, click columns, add filters, joins, grouping and sorting. The SQL updates as you go, with syntax highlighting.
- **Run it immediately.** Execute your query against realistic sample data generated from your own tables, and see sortable results.
- **Keep your work.** Save, pin, favourite and organise queries into collections. Every query you generate is recorded in history.
- **Find anything.** Press `Ctrl/⌘ + K` to search databases, tables, queries, templates and collections.

## Features

| Area | What you can do |
|---|---|
| **Database designer** | Create, rename and delete databases and tables. Add typed columns with required, primary key and foreign key options. Explore the schema as a tree. |
| **SQL builder** | Build SELECT, INSERT, UPDATE and DELETE visually. Filters with AND/OR, GROUP BY, HAVING, ORDER BY, LIMIT, DISTINCT, aggregates and joins. |
| **Demo execution** | Run the generated SQL on sample data from your own schema. Results appear in a sortable table you can export as CSV. |
| **SQL playground** | Run any SQL against four demo datasets: Employees, Students, Products and Orders. |
| **Query library** | Save, rename, edit, duplicate, pin and favourite queries. Move them between collections. |
| **History** | Every generated query is recorded and grouped by day. Search, filter, reopen or reuse any entry. |
| **Templates** | Six built-in templates for reports, analytics and data quality, which fill in from your own tables. Create your own. |
| **Global search** | Search everything in your workspace from one palette. |
| **Account** | Sign up, sign in, "Remember me", edit your profile, change your password, reset it by email, delete your account. |
| **Interface** | Light and dark modes, colour themes, a responsive layout for phones and desktops, keyboard shortcuts, and clear loading and empty states. |

## A quick tour

1. **Create a database** from the Databases page, then add tables such as `customers` and `orders`.
2. **Add columns** with types. Mark `customers.id` as the primary key, and `orders.customer_id` as a foreign key that points to it.
3. **Open the SQL builder**, pick `orders`, select a few columns, and add a condition like `total > 100`.
4. **Click Run.** Your query runs against generated sample data for your own tables.
5. **Save it**, then find it later in Saved queries, History or search.

Example output from the builder:

```sql
SELECT customers.name, COUNT(*) AS orders, SUM(orders.total) AS revenue
FROM orders
INNER JOIN customers ON orders.customer_id = customers.id
GROUP BY customers.name
HAVING COUNT(*) >= 2
ORDER BY revenue DESC
LIMIT 10;
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Lucide icons |
| Demo SQL engine | alasql, running in the browser |
| Backend | Node.js 18+, Express 4, Mongoose 7 |
| Database | MongoDB Atlas |
| Authentication | JWT, bcrypt, Nodemailer for password reset |
| Security | Helmet, express-rate-limit, CORS allow-list, startup configuration checks |
| Hosting | Frontend on Vercel, backend on Render |

