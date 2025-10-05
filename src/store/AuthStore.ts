import { makeObservable, override, runInAction } from "mobx";
import { User } from "../@types/graphql/Schema";
import AuthService from "../services/AuthService";
import BaseStore from "./BaseStore";

class AuthStore extends BaseStore {
  email: string = "";
  password: string = "";
  emailError: string = "";
  passwordError: string = "";
  user: User | null = null;
  accessToken: string | null = null;

  constructor() {
    super();
    makeObservable(this, {
      email: true,
      password: true,
      emailError: true,
      passwordError: true,
      user: true,
      accessToken: true,
      setEmail: true,
      setPassword: true,
      clearError: override,
      validateEmail: true,
      validatePassword: true,
      validate: true,
      signIn: true,
      signOut: true,
      isAuthenticated: true,
      initializeAuth: true,
    });
    this.initializeAuth();
  }

  setEmail(email: string) {
    this.email = email;

    if (this.emailError) {
      this.emailError = "";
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
    this.emailError = "";
  }

  validateEmail(): boolean {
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
    const resultValidatedEmail = this.validateEmail();
    const resultValidatedPassword = this.validatePassword();
    return resultValidatedEmail && resultValidatedPassword;
  }

  async signIn() {
    try {
      this.startLoading();
      const email = this.email;
      const password = this.password;

      const result = await AuthService.login(email, password);

      runInAction(() => {
        this.user = result.user;
        this.accessToken = result.accessToken;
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
        this.user = null;
        this.accessToken = null;
      });
    } catch (err: any) {
      this.writeError(err.message);
    } finally {
      this.endLoading();
    }
  }

  get isAuthenticated() {
    return !!(this.user && this.accessToken);
  }

  async initializeAuth() {
    try {
      const authData = await AuthService.getCurrentUser();

      if (authData) {
        runInAction(() => {
          this.accessToken = authData.accessToken;
          this.user = authData.user;
        });
      }
    } catch (error) {
      console.log("Error initializing auth:", error);
    }
  }
}

export default AuthStore;
