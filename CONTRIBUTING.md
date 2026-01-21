# Guia de Contribuição

Obrigado por considerar contribuir com o Price Automation App! 🎉

## Como Contribuir

1. **Fork** o repositório
2. **Clone** seu fork localmente
3. **Crie** uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
4. **Commit** suas mudanças (`git commit -m 'feat: adiciona MinhaFeature'`)
5. **Push** para a branch (`git push origin feature/MinhaFeature`)
6. **Abra** um Pull Request

## Padrões de Código

### Backend (Python)

- Use **Black** para formatação (linha 100 caracteres)
- Use **Ruff** para linting
- Adicione **type hints** sempre que possível
- Docstrings em formato Google Style

```python
def minha_funcao(param: str) -> dict:
    """
    Breve descrição da função.
    
    Args:
        param: Descrição do parâmetro
    
    Returns:
        Descrição do retorno
    """
    pass