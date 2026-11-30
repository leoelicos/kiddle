import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from './App.tsx'

describe('App', () => {
  it('renders the start screen and opens help', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Kiddle' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Tap Start to play')
    expect(screen.getByRole('timer')).toHaveTextContent('10')
    expect(screen.getByLabelText('Letter 1 of 4, blank')).toHaveTextContent('_')

    await user.click(screen.getByRole('button', { name: 'How to play' }))
    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Got it' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('plays a scripted word from the query string with the on-screen keyboard', async () => {
    const user = userEvent.setup()
    window.history.pushState({}, '', '/?word=book')
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByRole('status')).toHaveTextContent('Guess the letters!')
    await user.click(screen.getByRole('button', { name: 'B' }))
    await user.click(screen.getByRole('button', { name: 'O' }))
    await user.click(screen.getByRole('button', { name: 'K' }))
    expect(screen.getByRole('status')).toHaveTextContent('You win!')
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play again' })).toBeEnabled()
  })
})
