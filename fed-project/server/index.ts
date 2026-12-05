import type {Response, Request} from 'express';
import express from 'express';
import helmet from 'helmet';

const app = express();
app.use(helmet());
const port = process.env.PORT || 5000;

app.get('/', (req: Request, res: Response) => {
  res.send('Main page endpoint.');
});



app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});