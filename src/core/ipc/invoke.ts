import { invoke } from '@tauri-apps/api/core';
import type { z } from 'zod';

export interface IpcErrorShape {
  code: string;
  message: string;
}

export class FerrumIpcError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'FerrumIpcError';
    this.code = code;
  }
}

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

function normalizeError(err: unknown): FerrumIpcError {
  if (err instanceof FerrumIpcError) {
    return err;
  }
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const maybeCode =
      'code' in err && typeof (err as { code: unknown }).code === 'string'
        ? (err as { code: string }).code
        : 'IPC_ERROR';
    const maybeMessage =
      typeof (err as { message: unknown }).message === 'string'
        ? (err as { message: string }).message
        : 'Error inesperado en el motor Rust';
    return new FerrumIpcError(maybeCode, maybeMessage);
  }
  if (typeof err === 'string') {
    return new FerrumIpcError('IPC_ERROR', err);
  }
  return new FerrumIpcError('UNKNOWN', 'No se pudo completar la operación');
}

export async function invokeValidated<T>(
  command: string,
  schema: z.ZodType<T>,
  args?: Record<string, unknown>,
): Promise<T> {
  if (!isTauriRuntime()) {
    throw new FerrumIpcError(
      'NO_TAURI_RUNTIME',
      'Ferrum Files requiere ejecutarse dentro de la ventana nativa de Tauri (bun run tauri:dev).',
    );
  }

  try {
    const raw = await invoke<unknown>(command, args);
    return schema.parse(raw);
  } catch (err) {
    throw normalizeError(err);
  }
}
