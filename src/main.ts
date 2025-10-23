import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/interceptors';

async function bootstrap() {
  const port : number | string = process.env.PORT ?? 3000;
  const app = await NestFactory.create(AppModule);
  // app.useGlobalPipes(new ValidationPipe({
  //   whitelist:true,
  //   forbidNonWhitelisted:true,
  // }))
  app.useGlobalInterceptors(new LoggingInterceptor())
  await app.listen(port , ()=>{
    console.log(`server is running on port ${port}`);
  });
}
bootstrap();
