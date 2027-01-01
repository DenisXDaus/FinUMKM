import { app } from "./server.js";

const port = Number(process.env.PORT || 4000);

app.listen(port, () => {
  console.log(`FinUMKM backend berjalan di http://localhost:${port}`);
});
