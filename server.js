import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "public")));

const users = new Map();
const phones = new Set();

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRe = /^\d{10}$/;
const passRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

app.post("/api/register", (req, res) => {
    const body = req.body || {};
    const errors = {};

    if (!body.nombre || body.nombre.trim().length < 3) errors.nombre = "Mínimo 3 caracteres.";
    if (!emailRe.test(body.email)) errors.email = "Correo inválido.";
    if (!phoneRe.test(body.telefono)) errors.telefono = "Deben ser 10 dígitos.";
    if (!passRe.test(body.password)) errors.password = "Contraseña muy débil.";
    if (body.password !== body.password2) errors.password2 = "No coinciden.";
    if (!body.terminos) errors.terminos = "Acepta los términos.";
    
    // Honeypot check
    if (body.website && body.website.trim().length > 0) {
        return res.status(400).json({ message: "¡Bot detectado! (Honeypot lleno)" });
    }

    // Datos únicos
    if (users.has(body.email)) errors.email = "Este correo ya existe.";
    if (phones.has(body.telefono)) errors.telefono = "Este teléfono ya existe.";

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: "Validación fallida en servidor.", errors });
    }

    users.set(body.email, body);
    phones.add(body.telefono);
    res.status(201).json({ message: "✅ Registro exitoso en el servidor." });
});

app.listen(3000, () => console.log("🚀 Servidor en http://localhost:3000"));