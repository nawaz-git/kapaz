import { authApi, setAccessToken } from "./api";
import type { ApiResult, AuthPayload, CurrentUserPayload, LoginInput, RegisterInput } from "./types";

function storeAuthPayload(result: ApiResult<AuthPayload>) {
  if (result.ok) {
    setAccessToken(result.data.accessToken);
  }

  return result;
}

export async function register(input: RegisterInput) {
  return storeAuthPayload(await authApi.register(input));
}

export async function login(input: LoginInput) {
  return storeAuthPayload(await authApi.login(input));
}

export async function refreshSession() {
  return storeAuthPayload(await authApi.refresh());
}

export async function loadCurrentUser(): Promise<ApiResult<CurrentUserPayload>> {
  return authApi.me();
}

export async function logout() {
  const result = await authApi.logout();
  setAccessToken(null);
  return result;
}
