require("dotenv").config();
const { Client } = require("pg");

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  const result = await client.query(`
    update applications a
    set status = 'suspended'
    where a.status = 'pending'
      and exists (
        select 1
        from applications x
        where x.student_id = a.student_id
          and x.status = 'accepted'
      )
  `);

  console.log(`updated_rows=${result.rowCount}`);
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
