// src/features/users/user-form-modal.tsx

import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { Button } from '../../components/button'
import { Field, TextInput } from '../../components/field'
import { Modal } from '../../components/modal'

import type { User, UserInput } from '../../types/user.type'
import { createUser, updateUser } from './users.api'
import { formatCurrency, parseNumberSafe } from '../../lib/format'

const schema = z.object({
  nome: z.string().min(1, 'Obrigatório'),
  sobrenome: z.string().min(1, 'Obrigatório'),
  email: z.string().email('Email inválido'),
  endereco: z.string().min(1, 'Obrigatório'),
  data_nascimento: z.string().min(1, 'Obrigatório'),
  data_abertura: z.string().min(1, 'Obrigatório'),
  valor_carteira: z.number().nonnegative('Deve ser >= 0'),
  endereco_carteira: z.string().min(1, 'Obrigatório'),
})

type FormValues = z.infer<typeof schema>

function toFormValues(u: User | undefined): FormValues {
  const now = new Date().toISOString()
  return {
    nome: u?.nome ?? '',
    sobrenome: u?.sobrenome ?? '',
    email: u?.email ?? '',
    endereco: u?.endereco ?? '',
    data_nascimento: u?.data_nascimento ?? now,
    data_abertura: u?.data_abertura ?? now,
    valor_carteira: u?.valor_carteira ?? 0,
    endereco_carteira: u?.endereco_carteira ?? '',
  }
}

type Props = {
  mode: 'create' | 'edit'
  open: boolean
  onClose: () => void
  onDone: () => void
  initial?: User
  btcRate: number | null
  currency: string
}

export function UserFormModal(props: Readonly<Props>) {
  const { mode, open, onClose, onDone, initial, btcRate, currency } = props
  const qc = useQueryClient()

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(initial),
    mode: 'onBlur',
  })

  useEffect(() => {
    if (!open) return
    form.reset(toFormValues(initial))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial?.id])

  const [purchaseValue, setPurchaseValue] = useState<string>('')

  useEffect(() => {
    if (open) setPurchaseValue('')
  }, [open])

  const btc = form.watch('valor_carteira')

  const fiatFromBtc = useMemo(() => {
    if (!btcRate) return null
    if (!Number.isFinite(btc)) return null
    return btc * btcRate
  }, [btc, btcRate])

  const btcFromFiat = useMemo(() => {
    if (!btcRate) return null
    const pv = parseNumberSafe(purchaseValue)
    if (!Number.isFinite(pv)) return null
    if (pv < 0) return null
    return pv / btcRate
  }, [purchaseValue, btcRate])

  const createMutation = useMutation({
    mutationFn: (input: UserInput) => createUser(input),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['users'] })
      onDone()
    },
  })

  const updateMutation = useMutation({
    mutationFn: (payload: { id: number; input: UserInput }) => updateUser(payload.id, payload.input),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['users'] })
      onDone()
    },
  })

  const isSaving = createMutation.isPending || updateMutation.isPending

  function submit(values: FormValues) {
    const input: UserInput = {
      ...values,
      data_nascimento: values.data_nascimento,
      data_abertura: values.data_abertura,
    }

    if (mode === 'create') {
      createMutation.mutate(input)
      return
    }

    if (!initial) return
    updateMutation.mutate({ id: initial.id, input })
  }

  const title = mode === 'create' ? 'Adicionar carteira' : 'Editar carteira'

  return (
    <Modal
      open={open}
      title={title}
      onClose={() => {
        if (isSaving) return
        onClose()
      }}
    >
      <form className="space-y-6" onSubmit={form.handleSubmit(submit)}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Nome" error={form.formState.errors.nome?.message}>
            <TextInput {...form.register('nome')} placeholder="Ex.: Doroteya" />
          </Field>

          <Field label="Sobrenome" error={form.formState.errors.sobrenome?.message}>
            <TextInput {...form.register('sobrenome')} placeholder="Ex.: Powder" />
          </Field>

          <Field label="Email" error={form.formState.errors.email?.message}>
            <TextInput {...form.register('email')} placeholder="exemplo@email.com" />
          </Field>

          <Field label="Endereço" error={form.formState.errors.endereco?.message}>
            <TextInput {...form.register('endereco')} placeholder="Rua / Avenida..." />
          </Field>

          <Field
            label="Data de nascimento (ISO)"
            hint="A API usa string ISO (ex.: 1996-01-03T14:28:31Z)."
            error={form.formState.errors.data_nascimento?.message}
          >
            <TextInput {...form.register('data_nascimento')} placeholder="1996-01-03T14:28:31Z" />
          </Field>

          <Field
            label="Data de abertura (ISO)"
            hint="A API usa string ISO (ex.: 2018-05-16T15:50:23Z)."
            error={form.formState.errors.data_abertura?.message}
          >
            <TextInput {...form.register('data_abertura')} placeholder="2018-05-16T15:50:23Z" />
          </Field>

          <Field
            label="Endereço da carteira"
            hint="Sem validação rígida (apenas obrigatório)."
            error={form.formState.errors.endereco_carteira?.message}
          >
            <TextInput {...form.register('endereco_carteira')} placeholder="1Q956unZUz1RHVtUrZbEZSXgu65RLMF5h3" />
          </Field>

          <Field
            label="Saldo (BTC)"
            hint={btcRate && fiatFromBtc != null ? `≈ ${formatCurrency(fiatFromBtc, currency)} (${currency})` : undefined}
            error={form.formState.errors.valor_carteira?.message}
          >
            <TextInput
              type="number"
              step="0.00000001"
              inputMode="decimal"
              placeholder="0.22425090"
              {...form.register('valor_carteira', { valueAsNumber: true })}
            />
          </Field>
        </div>

        <div className="rounded-2xl bg-slate-900/40 p-4 ring-1 ring-slate-800">
          <div className="flex flex-col gap-1">
            <div className="text-sm font-semibold">Conversão por valor de compra</div>
            <div className="text-xs text-slate-400">
              Critério: ao informar um valor na moeda selecionada ({currency}), mostrar quanto BTC será adquirido.
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label={`Valor de compra (${currency})`}
              hint={btcRate ? `1 BTC ≈ ${formatCurrency(btcRate, currency)}` : 'Selecione uma moeda para buscar cotação.'}
            >
              <TextInput
                type="text"
                inputMode="decimal"
                value={purchaseValue}
                onChange={(e) => setPurchaseValue(e.target.value)}
                placeholder="Ex.: 1000,00"
                disabled={!btcRate}
              />
            </Field>

            <Field
              label="BTC que será adquirido"
              hint={btcFromFiat != null ? 'Clique em “Usar como saldo” para preencher o campo de BTC acima.' : undefined}
            >
              <div className="flex gap-2">
                <TextInput value={btcFromFiat == null ? '' : btcFromFiat.toFixed(8)} readOnly placeholder="—" className="font-mono" />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={btcFromFiat == null}
                  onClick={() => {
                    if (btcFromFiat == null) return
                    form.setValue('valor_carteira', btcFromFiat, { shouldValidate: true, shouldDirty: true })
                  }}
                >
                  Usar como saldo
                </Button>
              </div>
            </Field>
          </div>
        </div>

        {createMutation.isError || updateMutation.isError ? (
          <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300 ring-1 ring-rose-500/30">
            Erro ao salvar. Confira se a API local está rodando e tente novamente.
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {mode === 'create' ? 'Salvar' : 'Atualizar'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
