# Draw'another World
# 🎮 Projeto: Criação de personagens Web & Animação

## 1. Visão Geral do Projeto
Este projeto consiste em uma aplicação web interativa que permite aos usuários criar, customizar e colorir personagens em pixel art diretamente pelo navegador. O diferencial do sistema é a capacidade de exportar não apenas uma imagem estática, mas folhas de sprites (spritesheets) e animações prontas dos personagens customizados.

## 2. Objetivos
* Permitir a customização visual de personagens (cabelo, corpo, roupas) em tempo real.
* Implementar um sistema dinâmico de troca de cores via código (Grayscale Masking).
* Garantir a persistência de dados através de um sistema de contas de usuário.
* Disponibilizar uma ferramenta de exportação de animações (GIF ou PNG Spritesheet).

## 3. Público-Alvo
Desenvolvedores de jogos indie, entusiastas de pixel art, jogadores de RPG de mesa virtuais e criadores de conteúdo que precisam de avatares animados.

## 4. Requisitos Funcionais (RF)
*As funcionalidades que o sistema DEVE fazer.*

*   **RF01 - Cadastro de Usuário:** O sistema deve permitir que novos visitantes criem uma conta informando e-mail, nome de usuário e senha.
*   **RF02 - Autenticação (Login):** O usuário deve conseguir acessar sua conta de forma segura.
*   **RF03 - Painel do Criador (Canvas):** O sistema deve exibir uma interface visual onde o usuário monta o personagem.
*   **RF04 - Customização de Partes:** O usuário deve poder alternar entre diferentes tipos de corpo, cabelos e roupas.
*   **RF05 - Seleção de Cores:** O usuário deve poder escolher cores personalizadas para cada parte do personagem através de um seletor hexadecimal.
*   **RF06 - Salvamento de Personagem:** O usuário logado deve conseguir salvar suas criações no banco de dados para editar mais tarde.
*   **RF07 - Galeria Pessoal:** O usuário deve ter uma tela para visualizar todos os seus personagens salvos.
*   **RF08 - Exportação de Animação:** O sistema deve gerar um arquivo baixável (GIF ou folha de sprites em PNG) do personagem executando ciclos básicos (ex: respirando, andando).
*   **RF09 - Painel de Teste de Combos (Sandbox):** O sistema deve permitir que o usuário configure até 4 botões de ação para testar a transição de animações na tela.
*   **RF10 - Sistema de Condicionamento (Combos):** O motor do Canvas deve aceitar comandos simultâneos ou sequenciais para executar animações especiais (ex: Chute durante o Pulo).
*   **RF11 - Controle de Zoom e Enquadramento:** O sistema deve fornecer uma ferramenta de aproximação que permita ao usuário ajustar a visualização do Canvas e definir o enquadramento da imagem (corpo inteiro ou foco no rosto).
*   **RF12 - Centralização de Foco:** O sistema deve permitir que, ao aplicar o zoom máximo, o usuário consiga focar em partes específicas do personagem (como o rosto) ou afastar totalmente para visualizar o cenário de fundo (Background).
*   **RF13 - Exportação Customizada por Enquadramento:** O sistema deve permitir que o usuário baixe a imagem ou animação baseada no nível de zoom selecionado. Se o zoom estiver focado no rosto, o arquivo gerado para download (PNG/GIF) conterá apenas o recorte enquadrado do rosto do personagem.

## 5. Requisitos Não-Funcionais (RNF)
*Como o sistema deve se comportar (desempenho, segurança, etc).*

*   **RNF01 - Desempenho do Canvas:** A renderização e troca de cores no navegador deve ocorrer em tempo real (abaixo de 100ms de resposta).
*   **RNF02 - Segurança de Dados:** As senhas dos usuários devem ser criptografadas no banco de dados (usando bcrypt ou similar).
*   **RNF03 - Responsividade:** A interface do criador deve ser adaptada para telas de desktop (foco principal) e navegadores modernos.
*   **RNF04 - Escalabilidade do Banco:** O banco de dados deve armazenar os personagens em formato leve (JSON com IDs das peças), evitando sobrecarga de armazenamento de imagens.
*   **RNF05 - Renderização de Pixel Art (Pixel Perfect):** Ao aplicar o zoom, o navegador deve desativar a suavização de imagem (`imageSmoothingEnabled = false`), garantindo que os pixels permaneçam nítidos, nítidos e geométricos, sem embaçar ou distorcer a arte original.

## 6. Escopo Técnico Preliminar
*   **Front-end:** HTML5 (Canvas API), CSS3, JavaScript Vanilla (ou React).
*   **Back-end:** Node.js (Express) ou Python.
*   **Banco de Dados:** PostgreSQL ou MongoDB.
*   **Controle de Versão:** Git e GitHub.
