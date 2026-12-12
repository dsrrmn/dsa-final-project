import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { useFitScale } from '../../layouts/useFitScale';
import { AuthHero, AuthTabs } from './components/AuthChrome';
import { RegisterForm } from './RegisterForm';
import { SignInForm } from './SignInForm';

/**
 * Sign In and Registration screens (Figma 259:2352 and 259:2408), opened from the top nav's Log in.
 * Full screen, without the top nav: the hero stays pinned on the left while the form panel scrolls.
 * Drawn at the 1440-wide Figma size and scaled to the window like the rest of the app.
 */
export function AuthPage({ mode }: { mode: 'sign-in' | 'register' }) {
  const scale = useFitScale();
  // The hero takes 60% and the form panel 40%. The form grows with the panel so it fills it
  // on wide screens: about 70% of the panel's width, never smaller than the Figma size.
  const panelWidth = (0.4 * window.innerWidth) / scale;
  const formZoom = Math.min(1.4, Math.max(1, (panelWidth * 0.7) / 440));
  const panel = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const registered = (location.state as { registered?: string } | null)?.registered;

  // Switching tabs starts the new form at the top.
  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
  }, [mode]);

  return (
    <div className="h-dvh w-dvw overflow-hidden bg-white">
      <div
        className="flex overflow-hidden"
        style={{ zoom: scale, width: `calc(100dvw / ${scale})`, height: `calc(100dvh / ${scale})` }}
      >
        <AuthHero about={mode === 'register'} />
        <div ref={panel} className="h-full w-[40%] shrink-0 overflow-y-auto bg-white">
          <div className="flex min-h-full flex-col items-center justify-center p-auth">
            <div
              className={`flex w-full flex-col gap-form-row ${mode === 'sign-in' ? 'max-w-auth-login' : 'max-w-auth-signup'}`}
              style={{ zoom: formZoom }}
            >
              <AuthTabs />
              {mode === 'sign-in' ? (
                <SignInForm
                  notice={registered ? `Account created for ${registered}. Sign in to continue.` : undefined}
                />
              ) : (
                <RegisterForm />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
