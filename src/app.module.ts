import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'path';
import { AuthenticationModule } from './modules/auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [ConfigModule.forRoot({
    envFilePath: resolve('./config/.env.development'),
    isGlobal: true,
  }), MongooseModule.forRoot(process.env.DB_URI as string , {serverSelectionTimeoutMS : 30000}),EventEmitterModule.forRoot() ,AuthenticationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
