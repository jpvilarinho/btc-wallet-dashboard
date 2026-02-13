import { api } from '../../lib/http'
import type { User, UserInput } from '../../types/user.type'

export type UsersListResponse = {
  data: User[]
  total: number
}

const DEFAULT_PAGE_SIZE = 10

export async function fetchUsers(params: {
  page: number
  pageSize?: number
  q?: string
}): Promise<UsersListResponse> {
  const { page, pageSize = DEFAULT_PAGE_SIZE, q } = params

  const response = await api.get<User[]>('/users', {
    params: {
      _page: page,
      _limit: pageSize,
      ...(q ? { q } : {}),
    },
  })

  const headerTotal = response.headers['x-total-count']
  const total = headerTotal ? Number(headerTotal) : response.data.length

  return { data: response.data, total }
}

export async function createUser(input: UserInput): Promise<User> {
  const response = await api.post<User>('/users', input)
  return response.data
}

export async function updateUser(id: number, input: UserInput): Promise<User> {
  const response = await api.put<User>(`/users/${id}`, input)
  return response.data
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/users/${id}`)
}
