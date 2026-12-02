export type Product = {
  id: string;
  nome: string;
  marca: string;
};

export type ProductInput = Omit<Product, "id">;

const endpoint = process.env.NEXT_PUBLIC_MOCKAPI_URL?.trim().replace(/\/+$/, "");

function isProduct(value: unknown): value is Product {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "nome" in value &&
    "marca" in value &&
    typeof value.id === "string" &&
    typeof value.nome === "string" &&
    typeof value.marca === "string"
  );
}

export function isMockApiConfigured() {
  return Boolean(endpoint);
}

function getEndpoint() {
  if (!endpoint) {
    throw new Error(
      "A API ainda não foi configurada. Defina NEXT_PUBLIC_MOCKAPI_URL com a URL do recurso produtos."
    );
  }
  return endpoint;
}

async function ensureSuccess(response: Response) {
  if (response.ok) return;

  const details = await response.text();
  throw new Error(
    `MockAPI respondeu com erro (${response.status})${details ? `: ${details}` : "."}`
  );
}

function parseProducts(value: unknown): Product[] {
  if (!Array.isArray(value) || !value.every(isProduct)) {
    throw new Error(
      "A resposta da API não corresponde ao formato esperado (id, nome e marca)."
    );
  }

  return value;
}

function parseProduct(value: unknown): Product {
  if (!isProduct(value)) {
    throw new Error(
      "A resposta da API não corresponde ao formato esperado (id, nome e marca)."
    );
  }
  return value;
}

export async function listProducts(): Promise<Product[]> {
  const response = await fetch(getEndpoint(), { cache: "no-store" });
  await ensureSuccess(response);
  return parseProducts(await response.json());
}

export async function createProduct(product: ProductInput): Promise<Product> {
  const response = await fetch(getEndpoint(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  await ensureSuccess(response);
  return parseProduct(await response.json());
}

export async function updateProduct(
  id: string,
  product: ProductInput
): Promise<Product> {
  const response = await fetch(`${getEndpoint()}/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  await ensureSuccess(response);
  return parseProduct(await response.json());
}

export async function removeProduct(id: string): Promise<void> {
  const response = await fetch(`${getEndpoint()}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  await ensureSuccess(response);
}
