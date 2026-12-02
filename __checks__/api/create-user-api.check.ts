import { ApiCheck, AssertionBuilder, CheckGroupV2 } from "checkly/constructs";

export type User = {
    id: number,
    name: string,
    profile_url: string
}

export function createUserApiCheck(user: User, group: CheckGroupV2): ApiCheck {
  return new ApiCheck(`user-api-${user.id}`, {
    name: `User ${user.id}: ${user.name}`,
    group,
    degradedResponseTime: 10000,
    maxResponseTime: 30000,
    request: {
      method: 'GET',
      url: user.profile_url,
      headers: [
        { key: 'Authorization', value: 'Bearer {{AUTH_TOKEN}}' },
      ],
      assertions: [
        AssertionBuilder.statusCode().equals(200),
        AssertionBuilder.jsonBody('$.id').equals(user.id),
        AssertionBuilder.jsonBody('$.name').equals(user.name),
      ],
    },
  })
}