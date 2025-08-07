<template>
  <v-container>
    <v-row align="center">
      <v-col>
        <h1>Управление учетными записями</h1>
      </v-col>
      <v-col cols="auto">
        <v-btn color="primary" @click="addAccount">+ Добавить</v-btn>
      </v-col>
    </v-row>

    <v-row v-if="accounts.length === 0">
      <v-col>
        <v-alert type="info">Нет учетных записей</v-alert>
      </v-col>
    </v-row>

    <v-row v-for="account in accounts" :key="account.id">
      <v-col cols="12">
        <v-card>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="3">
                <v-text-field
                  label="Метка"
                  v-model="account.labelInput"
                  :hint="labelHint"
                  persistent-hint
                  :error-messages="account.labelError"
                  @blur="validateAndUpdate(account)"
                />
              </v-col>
              <v-col cols="12" sm="3">
                <v-select
                  label="Тип записи"
                  v-model="account.type"
                  :items="[{ title: 'Локальная', value: 'Local' }, { title: 'LDAP', value: 'LDAP' }]"
                  :error-messages="account.typeError"
                  @update:modelValue="validateAndUpdate(account)"
                />
              </v-col>
              <v-col cols="12" sm="3">
                <v-text-field
                  label="Логин"
                  v-model="account.login"
                  :error-messages="account.loginError"
                  @blur="validateAndUpdate(account)"
                />
              </v-col>
              <v-col v-if="account.type === 'Local'" cols="12" sm="2">
                <v-text-field
                  label="Пароль"
                  v-model="account.password"
                  :error-messages="account.passwordError"
                  @blur="validateAndUpdate(account)"
                />
              </v-col>
              <v-col cols="12" sm="1">
                <v-btn color="error" @click="removeAccount(account.id)">Удалить</v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import {type Account, useAccountsStore} from "@/stores/account.ts";

interface AccountWithValidation extends Account {
  labelInput: string
  labelError: string
  typeError: string
  loginError: string
  passwordError: string
}

const store = useAccountsStore()

const accounts = reactive<AccountWithValidation[]>(
  store.accounts.map((acc: Account) => ({
    ...acc,
    labelInput: acc.labels.map(label => label.text).join(';'),
    labelError: '',
    typeError: '',
    loginError: '',
    passwordError: ''
  }))
)

// Синхронизация с Pinia при добавлении/удалении
const syncAccounts = () => {
  accounts.length = 0
  store.accounts.forEach((acc: Account) => {
    accounts.push({
      ...acc,
      labelInput: acc.labels.map(label => label.text).join(';'),
      labelError: '',
      typeError: '',
      loginError: '',
      passwordError: ''
    })
  })
}

const labelHint = 'Введите метки через ; (максимум 50 символов)'

const validateAndUpdate = (account: AccountWithValidation) => {
  let isValid = true

  account.labelError = account.labelInput.length > 50 ? 'Максимум 50 символов' : ''
  account.loginError = account.login ? (account.login.length > 100 ? 'Максимум 100 символов' : '') : 'Обязательное поле'
  account.typeError = account.type ? '' : 'Обязательное поле'
  account.passwordError = account.type === 'Local' && !account.password ? 'Обязательное поле' :
    account.password && account.password.length > 100 ? 'Максимум 100 символов' : ''

  if (account.labelError || account.loginError || account.typeError || account.passwordError) {
    isValid = false
  }

  if (isValid) {
    const labels = account.labelInput
      ? account.labelInput.split(';').filter(l => l).map(text => ({ text }))
      : []

    store.updateAccount(account.id, {
      labels,
      type: account.type,
      login: account.login,
      password: account.type === 'Local' ? account.password : null
    })
  }
}

const addAccount = () => {
  store.addAccount()
  syncAccounts()
}

const removeAccount = (id: string) => {
  store.removeAccount(id)
  syncAccounts()
}
</script>
