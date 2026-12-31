import crypto from 'crypto';
import { Kafka, Producer, Consumer, logLevel } from 'kafkajs';
import { env } from '../config/env';
import { logger } from './logger';
import { KAFKA_TOPICS } from '../events/contracts';

const kafka = new Kafka({
  clientId: env.KAFKA_CLIENT_ID,
  brokers: env.KAFKA_BROKERS.split(',').map(b => b.trim()),
  logLevel: logLevel.WARN,
});

let producer: Producer | null = null;
let producerReady = false;

export async function connectKafkaProducer(): Promise<boolean> {
  try {
    producer = kafka.producer({ allowAutoTopicCreation: true });
    await producer.connect();
    producerReady = true;
    logger.info({ brokers: env.KAFKA_BROKERS }, 'Kafka producer connected');
    return true;
  } catch (err) {
    producerReady = false;
    logger.warn({ err }, 'Kafka producer unavailable — events will be logged only');
    return false;
  }
}

export async function publishEvent<T extends Record<string, unknown>>(
  topic: (typeof KAFKA_TOPICS)[keyof typeof KAFKA_TOPICS],
  key: string,
  payload: Omit<T, 'eventId' | 'occurredAt'>,
): Promise<void> {
  const envelope = {
    eventId: crypto.randomUUID(),
    occurredAt: new Date().toISOString(),
    ...payload,
  };

  if (!producer || !producerReady) {
    logger.debug({ topic, key, envelope }, 'Kafka offline — emitted local event log');
    return;
  }

  try {
    await producer.send({
      topic,
      messages: [{ key, value: JSON.stringify(envelope) }],
    });
  } catch (err) {
    logger.error({ err, topic, key }, 'Failed to publish Kafka event');
  }
}

export function createKafkaConsumer(groupId = env.KAFKA_GROUP_ID): Consumer {
  return kafka.consumer({ groupId });
}

export async function disconnectKafka(): Promise<void> {
  if (producer && producerReady) {
    await producer.disconnect().catch(() => undefined);
    producerReady = false;
  }
}
