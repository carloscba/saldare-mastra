export interface MovementCategorizationPort {
  classify(vectors: number[][]): Promise<string[]>;
}
