"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownUp,
  Boxes,
  Check,
  LoaderCircle,
  PackagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shapes,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createProduct,
  isMockApiConfigured,
  listProducts,
  Product,
  ProductInput,
  removeProduct,
  updateProduct,
} from "@/lib/products";

type LoadState = "loading" | "ready" | "error" | "missing";

const apiConfigured = isMockApiConfigured();

export function ProductsDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadState, setLoadState] = useState<LoadState>(
    apiConfigured ? "loading" : "missing"
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductInput>({ nome: "", marca: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refreshProducts = useCallback(async () => {
    if (!apiConfigured) {
      setLoadState("missing");
      return;
    }

    setLoadState("loading");
    setErrorMessage("");
    try {
      setProducts(await listProducts());
      setLoadState("ready");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível carregar os produtos."
      );
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;

    listProducts().then(
      (loadedProducts) => {
        if (!active) return;
        setProducts(loadedProducts);
        setLoadState("ready");
      },
      (error: unknown) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error ? error.message : "Não foi possível carregar os produtos."
        );
        setLoadState("error");
      }
    );

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    if (!query) return products;
    return products.filter((product) =>
      `${product.nome} ${product.marca} ${product.id}`
        .toLocaleLowerCase("pt-BR")
        .includes(query)
    );
  }, [products, search]);

  const brandCount = useMemo(
    () => new Set(products.map((product) => product.marca.trim().toLocaleLowerCase("pt-BR"))).size,
    [products]
  );

  function openCreateDialog() {
    setEditingProduct(null);
    setForm({ nome: "", marca: "" });
    setErrorMessage("");
    setDialogOpen(true);
  }

  function openEditDialog(product: Product) {
    setEditingProduct(product);
    setForm({ nome: product.nome, marca: product.marca });
    setErrorMessage("");
    setDialogOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const product = {
      nome: form.nome.trim(),
      marca: form.marca.trim(),
    };
    if (!product.nome || !product.marca) {
      setErrorMessage("Preencha o nome e a marca do produto.");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, product);
      } else {
        await createProduct(product);
      }
      setDialogOpen(false);
      await refreshProducts();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível salvar o produto."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Excluir o produto “${product.nome}”?`)) return;
    setDeletingId(product.id);
    setErrorMessage("");
    try {
      await removeProduct(product.id);
      await refreshProducts();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível excluir o produto."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Início">
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
              <Boxes className="size-5" aria-hidden="true" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">Prisma<span className="text-indigo-600">.</span></span>
          </Link>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Gerenciador de produtos
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <Shapes className="size-4" aria-hidden="true" />
              Catálogo
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-[2.1rem]">
              Produtos
            </h1>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Consulte e gerencie os produtos do seu catálogo.
            </p>
          </div>
          <Button
            onClick={openCreateDialog}
            disabled={!apiConfigured}
            className="h-10 gap-2 rounded-lg bg-indigo-600 px-4 text-white hover:bg-indigo-700"
          >
            <Plus className="size-4" aria-hidden="true" />
            Novo produto
          </Button>
        </div>

        {errorMessage && loadState !== "error" && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errorMessage}
          </div>
        )}

        {loadState === "missing" && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-950"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Configure sua API para começar</p>
              <p className="mt-1 text-amber-900/80">
                Crie o recurso <code className="rounded bg-amber-100 px-1 py-0.5">produtos</code> no MockAPI com os campos{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5">nome</code> e{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5">marca</code>, depois defina{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5">NEXT_PUBLIC_MOCKAPI_URL</code>.
                Consulte o README para instruções.
              </p>
            </div>
          </div>
        )}

        {loadState === "error" && (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage || "Não foi possível carregar os produtos."}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refreshProducts()}
              className="shrink-0 border-red-200 bg-white text-red-800 hover:bg-red-100"
            >
              Tentar novamente
            </Button>
          </div>
        )}

        <section aria-label="Resumo do catálogo" className="mb-6 grid gap-4 sm:grid-cols-2">
          <SummaryCard
            icon={<PackagePlus className="size-4" aria-hidden="true" />}
            label="Produtos cadastrados"
            value={loadState === "ready" ? products.length.toLocaleString("pt-BR") : "—"}
          />
          <SummaryCard
            icon={<Shapes className="size-4" aria-hidden="true" />}
            label="Marcas no catálogo"
            value={loadState === "ready" ? brandCount.toLocaleString("pt-BR") : "—"}
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
            <div>
              <h2 className="font-semibold tracking-tight">Todos os produtos</h2>
              <p className="mt-1 text-sm text-slate-500">
                {loadState === "ready"
                  ? `${filteredProducts.length} ${filteredProducts.length === 1 ? "item encontrado" : "itens encontrados"}`
                  : "Lista do catálogo"}
              </p>
            </div>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  aria-label="Buscar produtos"
                  placeholder="Buscar produto ou marca"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-9 rounded-lg border-slate-200 pl-9 text-sm shadow-none"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                aria-label="Atualizar lista"
                title="Atualizar lista"
                onClick={() => void refreshProducts()}
                disabled={!apiConfigured || loadState === "loading"}
                className="size-9 shrink-0 rounded-lg border-slate-200 text-slate-600"
              >
                <RefreshCw className={`size-4 ${loadState === "loading" ? "animate-spin" : ""}`} aria-hidden="true" />
              </Button>
            </div>
          </div>

          {loadState === "loading" ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-slate-500">
              <LoaderCircle className="size-6 animate-spin text-indigo-600" aria-hidden="true" />
              Carregando produtos...
            </div>
          ) : loadState === "error" || loadState === "missing" ? (
            <div className="flex min-h-48 items-center justify-center px-6 text-center text-sm text-slate-500">
              {loadState === "error"
                ? "Verifique a configuração da API e tente novamente."
                : "A lista será exibida depois que a API for configurada."}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                {search ? <Search className="size-5" aria-hidden="true" /> : <PackagePlus className="size-5" aria-hidden="true" />}
              </span>
              <h3 className="font-medium">
                {search ? "Nenhum produto encontrado" : "Seu catálogo está vazio"}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {search
                  ? "Tente buscar por outro nome, marca ou identificador."
                  : "Cadastre o primeiro produto para começar a organizar seu catálogo."}
              </p>
              {!search && (
                <Button
                  variant="outline"
                  onClick={openCreateDialog}
                  disabled={!apiConfigured}
                  className="mt-4 gap-2 rounded-lg"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Adicionar produto
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                  <TableHead className="h-11 pl-6 text-xs font-medium tracking-wide text-slate-500">
                    PRODUTO
                  </TableHead>
                  <TableHead className="h-11 text-xs font-medium tracking-wide text-slate-500">
                    MARCA
                  </TableHead>
                  <TableHead className="h-11 text-xs font-medium tracking-wide text-slate-500">
                    IDENTIFICADOR
                  </TableHead>
                  <TableHead className="h-11 pr-6 text-right text-xs font-medium tracking-wide text-slate-500">
                    AÇÕES
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id} className="border-slate-100">
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <PackagePlus className="size-4" aria-hidden="true" />
                        </span>
                        <span className="font-medium text-slate-900">{product.nome}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant="secondary" className="h-6 rounded-md bg-slate-100 px-2.5 font-normal text-slate-700">
                        {product.marca}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 font-mono text-xs text-slate-500">
                      {product.id}
                    </TableCell>
                    <TableCell className="py-4 pr-6">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar ${product.nome}`}
                          title="Editar"
                          onClick={() => openEditDialog(product)}
                          className="size-8 rounded-lg text-slate-500 hover:text-indigo-600"
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Excluir ${product.nome}`}
                          title="Excluir"
                          onClick={() => void handleDelete(product)}
                          disabled={deletingId === product.id}
                          className="size-8 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          {deletingId === product.id ? (
                            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="size-4" aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <ArrowDownUp className="size-3.5" aria-hidden="true" />
          Os dados são sincronizados diretamente com o MockAPI.
        </p>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="gap-0 overflow-hidden rounded-2xl border-slate-200 p-0 sm:max-w-md">
          <DialogHeader className="border-b border-slate-100 px-6 py-5">
            <DialogTitle className="text-lg font-semibold">
              {editingProduct ? "Editar produto" : "Novo produto"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Atualize os dados do produto no seu catálogo."
                : "Preencha os dados para adicionar um item ao catálogo."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave}>
            <div className="space-y-4 px-6 py-5">
              <div className="space-y-2">
                <Label htmlFor="product-name">Nome do produto</Label>
                <Input
                  id="product-name"
                  autoFocus
                  required
                  maxLength={100}
                  placeholder="Ex.: Fone sem fio"
                  value={form.nome}
                  onChange={(event) => setForm({ ...form, nome: event.target.value })}
                  className="h-10 rounded-lg border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-brand">Marca</Label>
                <Input
                  id="product-brand"
                  required
                  maxLength={80}
                  placeholder="Ex.: Acme"
                  value={form.marca}
                  onChange={(event) => setForm({ ...form, marca: event.target.value })}
                  className="h-10 rounded-lg border-slate-200"
                />
              </div>
              {errorMessage && (
                <p role="alert" className="flex items-center gap-2 text-sm text-red-600">
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  {errorMessage}
                </p>
              )}
            </div>
            <DialogFooter className="border-slate-100 bg-slate-50/70 px-6 py-4 sm:-mx-0 sm:-mb-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
                className="h-9 rounded-lg border-slate-200 bg-white"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="h-9 gap-2 rounded-lg bg-indigo-600 px-4 text-white hover:bg-indigo-700"
              >
                {saving ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="size-4" aria-hidden="true" />
                )}
                {saving ? "Salvando..." : editingProduct ? "Salvar alterações" : "Cadastrar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm shadow-slate-200/30">
      <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        {icon}
      </span>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 text-xl font-semibold tracking-tight">{value}</p>
      </div>
    </div>
  );
}
