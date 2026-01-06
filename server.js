require('dotenv').config(); // Додай цей рядок на самий початок
const express = require('express');
const multer = require('multer');
const pdf = require('pdf-parse');
const { OpenAI } = require('openai');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// Замінюємо довгий рядок ключа на змінну process.env.OPENAI_API_KEY
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Решта коду без змін...

app.use(express.json());
app.use(express.static('public'));

let documentContext = ""; // Тут зберігається "навчений" контекст

app.post('/upload', upload.single('file'), async (req, res) => {
    try {
        const data = await pdf(req.file.buffer);
        // Чанкінг: розбиваємо на шматки по 1000 символів
        const text = data.text;
        const chunks = text.match(/.{1,1000}/g) || [];
        documentContext = chunks.join("\n---\n"); 
        res.json({ message: "Документ вивчено! Можна ставити питання." });
    } catch (e) { res.status(500).json({ error: "Помилка завантаження" }); }
});

app.post('/chat', async (req, res) => {
    const { message } = req.body;
    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: "Ти CRM-помічник. Використовуй цей текст як базу знань: " + documentContext },
                { role: "user", content: message }
            ],
        });
        res.json({ reply: completion.choices[0].message.content });
    } catch (e) { res.status(500).json({ error: "Помилка API" }); }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});