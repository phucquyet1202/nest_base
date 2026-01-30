import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SocketService } from './socket.service';

const getSocketCorsOrigin = (): string[] | string => {
  const origin = process.env.SOCKET_CORS_ORIGIN;
  if (!origin || origin === '*') {
    return '*';
  }
  return origin.split(',').map((o) => o.trim());
};

@Injectable()
@WebSocketGateway({
  cors: {
    origin: getSocketCorsOrigin(),
    credentials: true,
  },
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SocketGateway.name);

  constructor(
    private readonly socketService: SocketService,
    private readonly configService: ConfigService,
  ) {
    const socketCorsOrigin = this.configService.get<string[]>(
      'app.socketCorsOrigin',
    );
    this.logger.log(
      `Socket CORS origin configured: ${socketCorsOrigin?.join(', ') || '*'}`,
    );
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.socketService.handleConnection(client);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.socketService.handleDisconnect(client);
  }

  @SubscribeMessage('message')
  handleMessage(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    return this.socketService.handleMessage(client, data);
  }

  emitToRoom(room: string, event: string, data: any) {
    this.server.to(room).emit(event, data);
  }

  emitToAll(event: string, data: any) {
    this.server.emit(event, data);
  }
}

