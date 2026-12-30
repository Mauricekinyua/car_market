import {Router, type Request, type Response, type NextFunction} from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {z} from 'zod';
import {prisma} from './db';


declare global{
    namespace Express{
        interface request {userId?: string}
    }
}

const COOKIE = 'token';
const isProd = process.env.NODE_ENV === 'production';

const cookieOpts={
    httpOnly: true,
    samesite: 'lax' as const,
    secure: isProd,
    maxAge: 7* 24 *60 *60 *1000,
};

function sign(userId: string){
    return jwt.sign({sub: userId}, process.env.JWT_SECRET!,{expiresIn:'7d'});
}

export function requireAuth(req:Request, res:Response, next:NextFunction){
    const token = req.cookies[COOKIE];
if(!token) return res.status(401).json({error:'Not logged in'});
try{
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {sub: string};
    req.userId = payload.sub;
    next();
}catch{
    res.status(401).json({error: "invalid User"});
}
}

export const auth = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
  phone: z.string().optional(),
});


auth.post("/register", async (req, res) => {
  const p = registerSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json(p.error.flatten());
  const exists = await prisma.user.findUnique({
    where: { email: p.data.email },
  });
  if (exists)
    return res.status(409).json({ error: "email already in use" });

  const user = await prisma.user.create({
    data: { ...p.data, password: await bcrypt.hash(p.data.password, 12) },
  });

  res.cookie(COOKIE, sign(user.id), cookieOpts);
  res.status(201).json({ id: user.id, name: user.name, email: user.email });
});
auth.post('/login',async(req, res)=>{
    const p = z
      .object({ email: z.string().email(), password: z.string() })
      .safeParse(req.body);
    if (!p.success) return res.status(400).json({ error: "Invalid input" });
    const user = await prisma.user.findUnique({
      where: { email: p.data.email },
    });
  const ok = user && (await bcrypt.compare(p.data.password, user.password));
  if (!user || !ok)
    return res.status(401).json({ error: "Wrong password or email" });

  res.cookie(COOKIE, sign(user.id),cookieOpts);
  res.json({id: user.id, name: user.name, email: user.email});
});

auth.post('/logout',(_req,res)=>{
    res.clearCookie(COOKIE,{...cookieOpts, maxAge: undefined});
    res.json({ok:true});
});

auth.get('/me', requireAuth,async(req,res)=>{
    const user = await prisma.user.findUnique({
        where: {id:req.userId},
        select:{id:true, name:true, email: true, phone: true},
    });
    res.json(user);
});


