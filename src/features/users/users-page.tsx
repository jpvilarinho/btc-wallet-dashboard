import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, Trash2, Pencil, Plus } from 'lucide-react'
import { Button } from '../../components/button'
import { Field, Select, TextInput } from '../../components/field'
import { fetchUsers, deleteUser } from './users.api'
import { fetchCurrencyMap, fetchBtcRate } from './currency.api'
import type { User } from '../../types/user.type'
import { UserFormModal } from './user-form-modal'
import { formatBtc, formatCurrency } from '../../lib/format'

const PAGE_SIZE = 10

export function UsersPage() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [currency, setCurrency] = useState('BRL')

  const [editing, setEditing] = useState<User | null>(null)
  const [creatingOpen, setCreatingOpen] = useState(false)

  const usersQuery = useQuery({
    queryKey: ['users', { page, search }],
    queryFn: () => fetchUsers({ page, pageSize: PAGE_SIZE, q: search.trim() || undefined }),
    placeholderData: keepPreviousData,
  })

  const currencyMapQuery = useQuery({
    queryKey: ['currencyMap'],
    queryFn: fetchCurrencyMap,
    staleTime: 1000 * 60 * 60,
  })

  const btcRateQuery = useQuery({
    queryKey: ['btcRate', currency],
    queryFn: () => fetchBtcRate(currency),
    enabled: Boolean(currency),
    staleTime: 1000 * 30,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteUser(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const total = usersQuery.data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const currencyOptions = useMemo(() => {
    const map = currencyMapQuery.data
    if (!map) return []
    return Object.keys(map)
      .sort((a, b) => a.localeCompare(b))
      .map((code) => ({ code, name: map[code] }))
  }, [currencyMapQuery.data])

  const btcToTarget = btcRateQuery.data
  const convertedHeader = currencyMapQuery.data?.[currency] ? `${currency} (${currencyMapQuery.data[currency]})` : currency

  // --- Sonar-friendly: no nested ternary in JSX ---
  const tableBody = (() => {
    if (usersQuery.isLoading) {
      return (
        <tr>
          <td className="px-4 py-6 text-slate-400" colSpan={7}>
            Carregando...
          </td>
        </tr>
      )
    }

    if (usersQuery.isError) {
      return (
        <tr>
          <td className="px-4 py-6 text-rose-400" colSpan={7}>
            Erro ao carregar usuários. Confira se a API local está rodando em http://localhost:3004/users
          </td>
        </tr>
      )
    }

    const list = usersQuery.data?.data ?? []
    if (!list.length) {
      return (
        <tr>
          <td className="px-4 py-6 text-slate-400" colSpan={7}>
            Nenhum resultado.
          </td>
        </tr>
      )
    }

    return list.map((u: User) => {
      const converted = btcToTarget ? u.valor_carteira * btcToTarget : null
      const convertedText = converted == null ? <span className="text-slate-500">—</span> : formatCurrency(converted, currency)

      return (
        <tr key={u.id} className="hover:bg-slate-900/40">
          <td className="px-4 py-3">
            <div className="font-medium text-slate-100">
              {u.nome} {u.sobrenome}
            </div>
            <div className="text-xs text-slate-500">ID {u.id}</div>
          </td>
          <td className="px-4 py-3 text-slate-300">{u.email}</td>
          <td className="px-4 py-3 text-slate-300">{u.endereco}</td>
          <td className="px-4 py-3 text-slate-300">{new Date(u.data_abertura).toLocaleDateString('pt-BR')}</td>
          <td className="px-4 py-3 font-mono text-slate-200">{formatBtc(u.valor_carteira)}</td>
          <td className="px-4 py-3 font-mono text-slate-200">{convertedText}</td>
          <td className="px-4 py-3">
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditing(u)}>
                <Pencil className="h-4 w-4" />
                Editar
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  const ok = globalThis.confirm(`Remover o registro de ${u.nome} ${u.sobrenome}?`)
                  if (ok) deleteMutation.mutate(u.id)
                }}
                isLoading={deleteMutation.isPending}
              >
                <Trash2 className="h-4 w-4" />
                Deletar
              </Button>
            </div>
          </td>
        </tr>
      )
    })
  })()

  let rateHint: React.ReactNode = null
  if (btcRateQuery.isLoading) {
    rateHint = <span className="ml-2 text-slate-500">(carregando cotação...)</span>
  } else if (btcRateQuery.isError) {
    rateHint = <span className="ml-2 text-rose-400">(erro na cotação)</span>
  } else if (btcToTarget) {
    rateHint = <span className="ml-2 text-slate-500">(1 BTC ≈ {formatCurrency(btcToTarget, currency)})</span>
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-950 ring-1 ring-slate-800">
        <div className="flex flex-col gap-4 p-4 md:flex-row md:items-end md:justify-between">
          <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-3">
            <Field label="Buscar" hint="Busca textual (q) via json-server.">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <TextInput
                  placeholder="Nome, email, endereço..."
                  value={search}
                  onChange={(e) => {
                    setPage(1)
                    setSearch(e.target.value)
                  }}
                  className="pl-9"
                />
              </div>
            </Field>

            <Field label="Moeda para conversão" hint="Cotação BTC → moeda selecionada.">
              <Select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={currencyMapQuery.isLoading || currencyMapQuery.isError}
              >
                {currencyOptions.length > 0 ? (
                  currencyOptions.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))
                ) : (
                  <option value={currency}>{currency}</option>
                )}
              </Select>
            </Field>

            <div className="flex items-end justify-end">
              <Button onClick={() => setCreatingOpen(true)}>
                <Plus className="h-4 w-4" />
                Adicionar carteira
              </Button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border-t border-slate-800">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-950">
              <tr className="text-xs uppercase tracking-wide text-slate-400">
                <th className="px-4 py-3">Usuário</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Endereço</th>
                <th className="px-4 py-3">Abertura</th>
                <th className="px-4 py-3">BTC</th>
                <th className="px-4 py-3">{convertedHeader}</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">{tableBody}</tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-800 px-4 py-3 md:flex-row md:items-center md:justify-between">
          <div className="text-xs text-slate-400">
            Total: <span className="text-slate-200">{total}</span> — Página {page} de {totalPages}
            {rateHint}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || usersQuery.isLoading}
            >
              Anterior
            </Button>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || usersQuery.isLoading}
            >
              Próxima
            </Button>
          </div>
        </div>
      </div>

      <UserFormModal
        mode="create"
        open={creatingOpen}
        onClose={() => setCreatingOpen(false)}
        onDone={() => {
          setCreatingOpen(false)
          setPage(1)
        }}
        btcRate={btcToTarget ?? null}
        currency={currency}
      />

      <UserFormModal
        mode="edit"
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        onDone={() => setEditing(null)}
        initial={editing ?? undefined}
        btcRate={btcToTarget ?? null}
        currency={currency}
      />
    </div>
  )
}
