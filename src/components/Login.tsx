import React, { useState } from 'react';

import { Flex } from 'rebass';

import supabase from '../api/supabase';
import { Button } from './common/Button';

import styled from 'styled-components';

// The whole household shares one technical account and the token is its
// password, so nobody has to type an e-mail. This address is not a secret, but
// it must match the one in db/supabase-auth.sql. `.invalid` can never receive
// mail, so nobody can hijack the account with a password reset.
const ACCOUNT_EMAIL = 'dom@assets.invalid';

// Login renders before Shopping, so the theme variables Shopping defines on its
// wrapper do not exist yet. Read the same localStorage key and set them here.
const getTheme = () => {
  try {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'pink';
  } catch {
    return 'pink';
  }
};

export const Login = () => {
  const [token, setToken] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    // Pasting from a chat easily drags in spaces or a line break.
    const password = token.replace(/\s/g, '');
    if (!password || busy) {
      return;
    }
    setBusy(true);
    setError('');

    // On success App swaps this screen out via onAuthStateChange, so only the
    // failure paths touch state here.
    supabase.auth
      .signIn({ email: ACCOUNT_EMAIL, password })
      .then(({ error: signInError }) => {
        if (!signInError) {
          return;
        }
        if (/confirm/i.test(signInError.message)) {
          setError('Konto niepotwierdzone — zaznacz „Auto Confirm User” w Supabase');
        } else if (/invalid/i.test(signInError.message)) {
          setError('Nieprawidłowy token');
        } else {
          setError(`Nie udało się zalogować: ${signInError.message}`);
        }
        setBusy(false);
      })
      .catch(() => {
        setError('Brak połączenia — spróbuj ponownie');
        setBusy(false);
      });
  };

  return (
    <Wrapper $theme={getTheme()} width="100vw" justifyContent="center" alignItems="center">
      {/* A real form with autocomplete hints lets the phone's password manager
          save the token. It wants a username too, hence the hidden field. */}
      <Form onSubmit={submit}>
        <Title>👶 Zaloguj się</Title>
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={ACCOUNT_EMAIL}
          readOnly
          hidden
        />
        <Input
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="token"
          aria-label="Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          autoFocus
        />
        {error ? <ErrorText>{error}</ErrorText> : null}
        <Button type="submit" disabled={busy} style={{ opacity: busy ? 0.6 : 1, marginTop: 8 }}>
          {busy ? 'Logowanie…' : 'Zaloguj'}
        </Button>
      </Form>
    </Wrapper>
  );
};

const Wrapper = styled(Flex)<{ $theme: string }>`
  --color-main: ${({ $theme }) => ($theme === 'pink' ? 'pink' : '#5163c7')};
  --color-deepmain: ${({ $theme }) => ($theme === 'pink' ? 'deeppink' : '#304096')};
  min-height: 100vh;
  padding: 16px;
  background: linear-gradient(160deg, var(--color-main) 0%, var(--color-deepmain) 100%);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 320px;
  padding: 24px 20px;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.25);
`;

const Title = styled.div`
  margin-bottom: 16px;
  color: var(--gray-700);
  font-size: 20px;
  font-weight: 700;
`;

const Input = styled.input`
  margin-bottom: 10px;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 6px;
  outline: none;
  font-size: 16px; /* 16px stops iOS Safari zooming in on focus */

  &:focus {
    border-color: var(--color-deepmain);
  }
`;

const ErrorText = styled.div`
  margin-bottom: 4px;
  color: crimson;
  font-size: 13px;
  font-weight: 600;
`;
