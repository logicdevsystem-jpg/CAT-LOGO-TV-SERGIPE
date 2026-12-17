import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./Catalogo', () => ({
  default: () => <section id="catalogo">Catálogo</section>,
}))

describe('App', () => {
  it('oferece um atalho de retorno ao topo da página', () => {
    render(<App />)

    expect(
      screen.getByRole('link', { name: 'Voltar ao início' }),
    ).toHaveAttribute('href', '#home')
    expect(document.getElementById('home')).toBeInTheDocument()
  })
})
