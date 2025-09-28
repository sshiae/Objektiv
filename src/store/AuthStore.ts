import { makeAutoObservable, runInAction } from "mobx";
import { Mutation, MutationLoginArgs, User } from "../@types/graphql/Schema";
import { apolloClient } from "../graphql/ApolloClient";
import LOGIN_MUTATION from "../graphql/mutations/AuthLoginMutation";
import AuthService from "../services/AuthService";

class AuthStore {
  email: string = "";
  password: string = "";
  loading: boolean = false;
  networkError: string = "";
  emailError: string = "";
  passwordError: string = "";
  user: User | null = null;
  accessToken: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  setEmail = (email: string) => {
    this.email = email;

    if (this.emailError) {
      this.emailError = "";
    }

    if (this.networkError) {
      this.networkError = "";
    }
  };

  setPassword = (password: string) => {
    this.password = password;

    if (this.password) {
      this.passwordError = "";
    }

    if (this.networkError) {
      this.networkError = "";
    }
  };

  clearError = () => {
    this.networkError = "";
    this.passwordError = "";
    this.emailError = "";
  };

  validateEmail = (): boolean => {
    const email = this.email.trim();
    if (!email) {
      this.emailError = "Email не может быть пустым";
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.emailError = "Неверный формат email";
      return false;
    }
    this.emailError = "";
    return true;
  };

  validatePassword = (): boolean => {
    if (!this.password) {
      this.passwordError = "Пароль не может быть пустым";
      return false;
    }
    if (this.password.length < 6) {
      this.passwordError = "Пароль должен быть не короче 6 символов";
      return false;
    }
    this.passwordError = "";
    return true;
  };

  validate = () => {
    this.clearError();
    const resultValidatedEmail = this.validateEmail();
    const resultValidatedPassword = this.validatePassword();
    return resultValidatedEmail && resultValidatedPassword;
  };

  signIn = async () => {
    try {
      this.startLoading();
      const email = this.email;
      const password = this.password;
      const res = await apolloClient.mutate<Mutation, MutationLoginArgs>({
        mutation: LOGIN_MUTATION,
        variables: { email, password },
      });
      const payload = res.data?.login;
      if (!payload) {
        throw new Error("Произошла ошибка при попытке авторизоваться");
      }

      const { accessToken, refreshToken } = payload;
      const returnedUsed: User = payload.user;
      await AuthService.saveToken(accessToken, refreshToken ?? null);
      await AuthService.saveUser(returnedUsed);

      runInAction(() => {
        this.user = returnedUsed;
        this.accessToken = accessToken;
      });
    } catch (err: any) {
      this.writeError(err.message);
    } finally {
      this.endLoading();
    }
  };

  signOut = async () => {
    try {
      this.startLoading();
      await AuthService.clearTokens();

      runInAction(() => {
        this.user = null;
        this.accessToken = null;
      });
    } catch (err: any) {
      this.writeError(err.message);
    } finally {
      this.endLoading();
    }
  };

  get isAuthenticated() {
    return !!(this.user && this.accessToken);
  }

  startLoading = () => {
    runInAction(() => {
      this.clearError();
      this.loading = true;
    });
  };

  endLoading = () => {
    runInAction(() => {
      this.loading = false;
    });
  };

  writeError = (error: string | null) => {
    runInAction(() => {
      this.networkError = error || "Произошла непредвиденная ошибка";
    });
  };
}

export default AuthStore;
