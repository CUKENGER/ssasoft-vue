import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Account {
  id: string
  labels: { text: string }[]
  type: 'LDAP' | 'Local'
  login: string
  password: string | null
}

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([])

  const addAccount = () => {
    accounts.value.push({
      id: Math.random().toString(36).slice(2),
      labels: [],
      type: 'Local',
      login: '',
      password: ''
    })
  }

  const removeAccount = (id: string) => {
    accounts.value = accounts.value.filter(acc => acc.id !== id)
  }

  const updateAccount = (id: string, updated: Partial<Account>) => {
    const index = accounts.value.findIndex(acc => acc.id === id)
    if (index !== -1) {
      accounts.value[index] = { ...accounts.value[index], ...updated }
    }
  }

  return { accounts, addAccount, removeAccount, updateAccount }
})
