import 'dotenv/config';
import express, {type Request, type Response, type NextFunction} from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import {listings} from './listings'
import {auth} from'./auth';
import {uploads} from './upload';


const app = express();
app.use(helmet());
app.use(cors({origin: process.env.WEB_URL ?? 'http://localhost:3000', credentials: true}));

app.use(express.json());
app.use(cookieParser());

// Debug: print every request that reaches the backend
app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});

app.get('/health',(_req,res)=>res.json({ok:true}));
app.use("/api/auth", auth);
app.use("/api/listings", listings);
app.use("/api/uploads", uploads);


//catch errors//

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});
  

//start Server
const port = Number(process.env.PORT ?? 4000);
app.listen(port, ()=> console.log(`Listening to port ${port}.`))

