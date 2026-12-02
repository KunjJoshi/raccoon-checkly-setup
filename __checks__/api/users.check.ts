import * as fs from 'fs'
import * as path from 'path'
import { apiGroup } from './api-group.check'
import { createUserApiCheck, User } from './create-user-api.check'

const file = fs.readFileSync(path.join(__dirname, 'users.json'), 'utf-8')
const { users } = JSON.parse(file) as { users: User[] }

for (const user of users) {
    createUserApiCheck(user, apiGroup)
}
