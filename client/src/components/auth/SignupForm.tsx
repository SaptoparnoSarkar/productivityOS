'use client'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signupSchema, type SignupFormData } from '@/schemas/auth.schema'
import { FieldGroup } from '../ui/field'
import { CustomInputs } from '../ui/CustomInputs'
import { signup } from '@/lib/api/auth'
import { useState } from 'react'
import Spinner from '../ui/spinner'
import { ArrowRight, ShieldCheck, TriangleAlert } from 'lucide-react'
import Link from 'next/link'

// Front-end only: set to false to re-open the form. The API still accepts sign-ups.
const SIGNUP_DISABLED = true

export function SignupForm() {
    const form = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            email: "",
            password: "",
            confirmPassword: "",
        },
    })

    const router = useRouter()
    const [formError, setFormError] = useState<string>('')

    async function onSubmit(data: SignupFormData) {
        if (SIGNUP_DISABLED) return
        setFormError('');
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        try {
            await signup(data.email, data.password, timezone)
            //Redirect with email in URL
            router.push(`/verify-email?email=${encodeURIComponent(data.email)}`)
        } catch (error) {
            if (error instanceof Error) {
                setFormError(error.message)
            } else {
                setFormError('An unexpected error occurred. Please try again.')
            }
            setTimeout(() => {
                setFormError('')
            }, 3000)
        }
    }

    return (
        <>
            <div className='mb-8'>
                <p className="text-xs font-medium  uppercase tracking-[0.18em] text-white">
                    Welcome to Productivity<span className='text-violet-300'>OS</span>
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white">
                    Create account to get started
                </h2>
                <p className="mt-5 text-sm leading-6 text-white/40">
                    Join the community and start tracking your progress today.
                </p>
            </div>

            <div className='mb-6 border border-amber-400/20 bg-amber-400/8 text-amber-200 rounded-lg px-3 py-2.5 flex flex-col gap-2'>
                <div className='flex gap-2 items-start'>
                    <TriangleAlert className='size-6 shrink-0 mt-0.5 ' />Sign-up is closed in this demo because the verification email can't reach new users yet.
                </div>
                <Link href={'/signin'} className='font-semibold hover:underline underline-offset-4 text-center mx-auto'>Sign in with demo account.</Link>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className='auth-form'>
                <fieldset disabled={SIGNUP_DISABLED} className='min-w-0 disabled:opacity-50'>
                    <FieldGroup>
                        <div className="flex flex-col gap-5 text-white [&_input]:h-12 [&_input]:rounded-xl [&_input]:border-white/10 [&_input]:bg-white/[0.045] [&_input]:px-4 [&_input]:text-sm [&_input]:text-white [&_input]:shadow-none [&_input]:outline-none [&_input]:transition [&_input]:placeholder:text-white/20 [&_input:focus]:border-violet-400/70 [&_input:focus]:ring-4 [&_input:focus]:ring-violet-500/10 [&_label]:text-xs [&_label]:font-medium [&_label]:text-white/65">
                            <CustomInputs
                                control={form.control}
                                name='email'
                                label='Email'
                                type="email"
                                placeholder='you@example.com'
                                autocomplete='email'

                            />
                            <CustomInputs
                                control={form.control}
                                name='password'
                                label='Password'
                                type="password"
                                placeholder='Create a strong password'
                                autocomplete='new-password'

                            />
                            <CustomInputs
                                control={form.control}
                                name='confirmPassword'
                                label='Confirm Password'
                                type="password"
                                placeholder='Confirm your password'
                                autocomplete='new-password'

                            />
                        </div>
                    </FieldGroup>
                </fieldset>

                <div className='mt-2 flex flex-col'>
                    {formError && (
                        <p
                            role="alert"
                            className="mt-4 rounded-lg border border-red-400/20 bg-red-400/8 px-3 py-2.5 text-center text-xs text-red-200"
                        >
                            {formError}
                        </p>
                    )}
                    <button
                        type='submit'
                        disabled={SIGNUP_DISABLED || form.formState.isSubmitting}
                        className='group mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-sm font-semibold text-white shadow-[0_12px_35px_rgba(124,58,237,0.28)] transition hover:-translate-y-0.5 hover:bg-violet-400 hover:shadow-[0_16px_42px_rgba(124,58,237,0.38)] disabled:pointer-events-none disabled:opacity-50'
                    >
                        {form.formState.isSubmitting ? (
                            <span className='inline-flex items-center gap-2'>
                                <Spinner />
                                Creating account...

                            </span>
                        ) : (
                            <>
                                Create account
                                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                            </>

                        )}
                    </button>

                    <p className='mt-6 text-center text-xs text-white/35'>
                        Already have an account?{' '}
                        <Link href='/signin' className='font-semibold text-violet-300 transition-colors hover:text-violet-200'>Sign in</Link>
                    </p>
                </div>
            </form>

            <div className="mt-8 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-5 text-[10px] text-white/25">
                <ShieldCheck className="size-3.5" />
                Your account is protected with secure authentication
            </div>
        </>
    )
}
