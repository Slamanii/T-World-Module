import express, { Express } from "express";
import cors from "cors";
import "dotenv/config"
import cron from "node-cron";
import { config } from "./config/config";
import rateLimit from "express-rate-limit"
import { connectToMongoDB } from "./config/mongoose";
import authRoutes from './routes/auth.routes';
import contentRoutes from './routes/content.routes';
import tokensRoutes from './routes/tokens.routes';
import mediaRoutes from './routes/media.routes';
import usersRoutes from './routes/users.routes';


const app: Express = express();

//I didnt end up wiring the rate limiter, but it is needed to prevent token reward spam attacks
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

const PORT = config.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use((req, _res, next) => {
    console.log(`${req.method} ${req.url}`);
    next(); 
})


app.use('/auth', authRoutes);
app.use('/', contentRoutes);
app.use('/', tokensRoutes);
app.use('/', mediaRoutes);
app.use('/', usersRoutes);

export default app;

app.get('/', (req, res) => {res.send('Wazza!, server is running on Port 3000')});


async function startService() {
  await connectToMongoDB();
  app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
}


startService()

