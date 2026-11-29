export interface DescriptionEmbeddingPort {
  embed(descriptions: string[]): Promise<number[][]>;
}
