require('dotenv').config();

const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();


app.use(express.json());

// Logger Middleware
app.use((req, res, next) => {

    console.log(req.method, req.url);

    next();

});

app.set('port', 3000);

// Static Image Middleware
app.use('/images', express.static('images'));

// Configure CORS
app.use((req, res, next) => {

    res.setHeader('Access-Control-Allow-Origin', '*');

    res.setHeader(
        'Access-Control-Allow-Methods',
        'GET,HEAD,OPTIONS,POST,PUT,DELETE'
    );

    res.setHeader(
        'Access-Control-Allow-Headers',
        'Origin, Accept, X-Requested-With, Content-Type'
    );

    if (req.method === 'OPTIONS') {

        return res.sendStatus(200);

    }

    next();

});

const url = process.env.MONGODB_URI;

const client = new MongoClient(url);

let db;

async function startServer() {

    try {

        await client.connect();

        console.log('Connected successfully to MongoDB');

        db = client.db('angiesroom');

        app.get('/', (req, res) => {

            res.send('Server Running');

        });

        app.get('/lessons', async (req, res) => {
            const lessons = await db
        .collection('lessons')
        .find({})
        .toArray();

    res.send(lessons);

});
// Search lessons
app.get('/search', async (req, res) => {

    try {

        const search = String(req.query.q || '');

        const lessons = await db
            .collection('lessons')
            .find({})
            .toArray();

        const results = lessons.filter(lesson => {

            return (
                lesson.subject.toLowerCase().includes(search.toLowerCase()) ||
                lesson.location.toLowerCase().includes(search.toLowerCase()) ||
                String(lesson.price).includes(search) ||
                String(lesson.availability).includes(search)
            );

        });

        res.send(results);

    } catch (error) {

        console.error(error);

        res.status(500).send('Error searching lessons');

    }

});


      app.post('/orders', async (req, res) => {

    const result = await db
        .collection('orders')
        .insertOne(req.body);

    res.send(result);

});
     app.put('/lessons/:id', async (req, res) => {

    const lessonId = Number(req.params.id);

    const result = await db
        .collection('lessons')
        .updateOne(
            { id: lessonId },
            { $set: req.body }
        );

    res.send(result);

});

        const port = process.env.PORT || 3000;

        app.listen(port, () => {

            console.log(`Express server is running on port ${port}`);

        });

    } catch (error) {

        console.error('MongoDB connection failed:', error);

    }

}

startServer();