import {
  Mutation,
  MutationLoginArgs,
  User,
} from "@/features/auth/graphql/generated/graphql";
import { useMutation } from "@apollo/client/react";
import { createContext, useEffect, useState } from "react";
import LOGIN_MUTATION from "../graphql/mutations/authLoginMutation";
import {
  clearTokens,
  getAccessToken,
  getUser,
  saveToken,
  saveUser,
} from "../services/authService";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  const [login] = useMutation<Mutation, MutationLoginArgs>(LOGIN_MUTATION);

  useEffect(() => {
    (async () => {
      const saved = await getUser();
      const token = await getAccessToken();
      if (saved && token) {
        setUser(saved);
      } else {
        setUser(null);
      }
      setInitializing(false);
    })();
  }, []);

  const signIn = async (email: string, password: string) => {
    const res = await login({ variables: { email, password } });
    const payload = res.data?.login;
    if (!payload) {
      throw new Error("Invalid login response");
    }

    const { accessToken, refreshToken } = payload;
    const returnedUsed: User = payload.user;
    await saveToken(accessToken, refreshToken ?? null);
    await saveUser(returnedUsed);
    setUser(returnedUsed);
  };

  const signOut = async () => {
    await clearTokens();
    setUser(null);
  };

  const value: AuthContextValue = {
    user,
    loading: initializing,
    signIn,
    signOut,
    isAuthenticated: !!user,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
};
