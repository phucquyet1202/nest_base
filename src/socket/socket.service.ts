import { Injectable } from '@nestjs/common';
import { Socket } from 'socket.io';

@Injectable()
export class SocketService {
  private readonly connectedClients = new Map<string, Socket>();

  handleConnection(client: Socket): void {
    this.connectedClients.set(client.id, client);
  }

  handleDisconnect(client: Socket): void {
    this.connectedClients.delete(client.id);
  }

  handleMessage(client: Socket, data: any): { event: string; data: any } {
    return {
      event: 'message',
      data: {
        clientId: client.id,
        message: data,
        timestamp: new Date().toISOString(),
      },
    };
  }

  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  joinRoom(client: Socket, room: string): void {
    client.join(room);
  }

  leaveRoom(client: Socket, room: string): void {
    client.leave(room);
  }
}

