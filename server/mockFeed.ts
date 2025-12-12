import { PriceFeedClient } from '../utils/websocket';

let client: PriceFeedClient | null = null;

export function startPriceFeed(): PriceFeedClient {
  if (client) {
    client.disconnect();
  }
  
  client = new PriceFeedClient();
  return client;
}

export function stopPriceFeed() {
  if (client) {
    client.disconnect();
    client = null;
  }
}

export function getPriceFeedClient(): PriceFeedClient | null {
  return client;
}