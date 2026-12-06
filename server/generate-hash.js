import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.log("Uso: node server/generate-hash.js minhaSenha");
  process.exit(1);
}
console.log(await bcrypt.hash(password, 10));
