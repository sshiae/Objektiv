import { makeObservable, override, runInAction } from "mobx";
import AuthService from "../../services/auth/AuthService";
import BaseStore from "../BaseStore";

class AuthStore extends BaseStore {
  login: string = "";
  password: string = "";
  loginError: string = "";
  passwordError: string = "";
  accessToken: string | null = null;

  constructor() {
    super();
    makeObservable(this, {
      login: true,
      password: true,
      loginError: true,
      passwordError: true,
      accessToken: true,
      setLogin: true,
      setPassword: true,
      clearError: override,
      validateLogin: true,
      validatePassword: true,
      validate: true,
      signIn: true,
      signOut: true,
      forceLogout: true,
      isAuthenticated: true,
      initializeAuth: true,
    });
    this.initializeAuth();
  }

  setLogin(login: string) {
    this.login = login;

    if (this.loginError) {
      this.loginError = "";
    }

    if (this.networkError) {
      this.networkError = "";
    }
  }

  setPassword(password: string) {
    this.password = password;

    if (this.passwordError) {
      this.passwordError = "";
    }

    if (this.networkError) {
      this.networkError = "";
    }
  }

  clearError() {
    this.networkError = "";
    this.passwordError = "";
    this.loginError = "";
  }

  validateLogin(): boolean {
    const login = this.login.trim();
    if (!login) {
      this.loginError = "Логин не может быть пустым";
      return false;
    }
    this.loginError = "";
    return true;
  }

  validatePassword(): boolean {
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
  }

  validate() {
    this.clearError();
    const resultValidatedLogin = this.validateLogin();
    const resultValidatedPassword = this.validatePassword();
    return resultValidatedLogin && resultValidatedPassword;
  }

  async signIn() {
    try {
      this.startLoading();
      const login = this.login;
      const password = this.password;

      const result = await AuthService.login(login, password);

      runInAction(() => {
        this.accessToken = result.token;
      });
    } catch (err: any) {
      this.writeError(err.message);
    } finally {
      this.endLoading();
    }
  }

  async signOut() {
    try {
      this.startLoading();
      await AuthService.logout();

      runInAction(() => {
        this.accessToken = null;
      });
    } catch (err: any) {
      this.writeError(err.message);
    } finally {
      this.endLoading();
    }
  }

  async forceLogout() {
    try {
      await AuthService.logout();
      runInAction(() => {
        this.accessToken = null;
      });
    } catch (err: any) {
      console.error("Error during force logout:", err);
      runInAction(() => {
        this.accessToken = null;
      });
    }
  }

  get isAuthenticated() {
    return !!this.accessToken;
  }

  async initializeAuth() {
    try {
      const authData = await AuthService.getCurrentUser();

      if (authData) {
        runInAction(() => {
          this.accessToken = authData.accessToken;
        });
      }
    } catch (error) {
      console.log("Error initializing auth:", error);
    }
  }
}

export default AuthStore;
