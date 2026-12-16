---
title: Convenções
description: As convenções de código que o Moonlight Station espera, cobrindo regras gerais de programação e regras específicas da base de código.
---

Existem infinitas formas de programar a mesma coisa, mas algumas delas farão com que o seu PR seja rejeitado.

Nesta página você vai aprender tudo sobre as convenções de código que escolhemos para a base de código, e que você precisará seguir se quiser que o seu PR seja mesclado.

Veja [Organização da Base de Código](/general-development/codebase-info/codebase-organization/) para diretrizes sobre como os arquivos e pastas são organizados na base de código do SS14.

Leia as [Diretrizes de Pull Request](/general-development/codebase-info/pull-request-guidelines/) para aprender como tornar o seu código mais fácil de revisar pelos mantenedores.

:::note
Tenha em mente que algumas áreas mais antigas da base de código podem não seguir estas convenções. Elas devem ser refatoradas no futuro para segui-las. Todo código novo deve tentar seguir estas convenções o mais fielmente possível.
:::

## Convenções gerais de programação

Estas convenções não são específicas do Space Station 14, e você deveria segui-las independentemente do projeto em que estiver trabalhando. Qualquer programador experiente deveria conhecê-las de cor.

### Não copie e cole código

Se você estiver olhando para outro trecho de código e pensando "quero fazer a mesma coisa que isso": **NÃO** copie e cole. Crie uma nova função ou algum outro tipo de abstração que permita reutilizar o máximo de código possível.

Copiar e colar código é um perigo gigantesco para a manutenção, pois, no futuro, se alguém precisar atualizar o código que você copiou, terá que fazer isso em _dois_ lugares (e precisará saber que esses _dois lugares_ existem).

Claro, existem situações em que você pode pensar que está "copiando e colando" código inevitável. Por exemplo, a estrutura básica para fazer um `EntitySystem` que faz alguma coisa sempre tem uma definição de classe, algumas dependências, um `override void Initialize()`, e assim por diante. Esse tipo de "boilerplate" pode ser copiado, pois realmente não há como evitá-lo.

### Não use strings/números mágicos

Estes são, de certa forma, um subconjunto de "não copie e cole código". Um valor "mágico" é qualquer caso em que você tem um valor no código, como uma string ou um número, e ele precisa ser _aquele_ valor específico porque tem que ser igual a algum outro valor em algum outro lugar.

A ideia aqui é "faça com que, se dois valores precisarem coincidir, seja praticamente impossível que eles não coincidam." Seja por meio de um erro de compilação, de uma falha em um teste unitário, de um crash garantido na inicialização, o que for.

No caso mais simples, esses valores mágicos devem ser simplesmente armazenados em um `const` ou `static readonly` referenciado em vários lugares, para que o compilador de C# garanta que eles serão sempre iguais. Se você precisar referenciar o ID de um protótipo a partir de C#, defina o ID do protótipo em um `static readonly ProtoId<T>`, já que nossas ferramentas de validação garantem que os IDs nesses campos sejam sempre válidos.

### Comentários

- Comente o código em um nível alto para explicar _o que_ o código está fazendo e, mais importante, _por que_ ele está fazendo aquilo.

- Ao documentar classes, structs, métodos, propriedades/campos e membros de classe, use [documentação XML](https://docs.microsoft.com/en-us/dotnet/csharp/language-reference/xmldoc/). DataFields e métodos públicos devem sempre ser documentados.
  - Exemplo:
  ```csharp
      /// <summary>
      /// Reseta o InteractCounter no <see cref="FooComponent"/>.
      /// </summary>
      /// <remarks>
      /// Este é um método público que outros sistemas podem chamar para interagir com o FooComponent!
      /// Lembre que métodos públicos devem sempre usar docstring.
      /// </remarks>
      [PublicAPI]
      public void ResetInteractCounter(Entity<FooComponent?> ent)
  ```

#### Por que, não o quê

Algumas pessoas seguem cegamente a regra "comente o porquê, não o quê" e acham que "o código deve ser autodocumentado e comentários são o último recurso". Abaixo apresentamos alguns exemplos que esperamos que mudem a sua opinião.

##### Exemplo 1

```csharp
var fractionalPressureChange = Atmospherics.R * (outlet.Air.Temperature / outlet.Air.Volume + inlet.Air.Temperature / inlet.Air.Volume);
```

Todas as variáveis têm nomes autodocumentados (_R_ é uma exceção, pois é a constante dos gases ideais, e as convenções da física existem muito antes dos computadores, então isso segue a convenção). Obviamente, o comentário _não_ deve ser:

```csharp
// Pegue R e multiplique pela razão da temperatura de saída dividida pelo volume de ar de saída e some ao ...
var fractionalPressureChange = Atmospherics.R * (outlet.Air.Temperature / outlet.Air.Volume + inlet.Air.Temperature / inlet.Air.Volume);
```

Porque isso só explica o que o código está literalmente fazendo, algo que você já conseguiria entender com uma leitura rápida do código. **Contudo, você continua sem absolutamente nenhuma ideia do que este código faz e por quê**, mesmo que o código seja autodocumentado.

Você não sabe de onde veio essa fórmula mágica, o que ela tenta alcançar, ou mesmo se a fórmula está correta. Portanto, isso precisa ser documentado:

```csharp
// Queremos que os mols transferidos sejam proporcionais à diferença de pressão, ou seja,
// dn/dt = G*P

// Para resolver isso precisamos escrever dn em termos de P. Como PV=nRT, dP/dn=RT/V.
// Isso assume que a mudança de temperatura ao transferir dn mols é desprezível.
// Como temos P=Pi-Po, então dP/dn = dPi/dn-dPo/dn = R(Ti/Vi - To/Vo):
var dPdn = Atmospherics.R * (outlet.Air.Temperature / outlet.Air.Volume + inlet.Air.Temperature / inlet.Air.Volume);
```

##### Exemplo 2

```csharp
if (HasComp<MindContainerComponent>(uid))
    return;

// mais coisas
```

Obviamente, este código pula "mais coisas" se a entidade representada por _uid_ já tiver um MindContainerComponent. Este código é o mais autodocumentado possível, ele literalmente só retorna antes se houver um MindContainer. O que precisa ser documentado é _por que_ este código precisa pular *uid*s que já têm um MindContainerComponent:

```csharp
// Não permita que jogadores que ingeriram cognizina sejam elegíveis a assumir como fantasma
if (HasComp<MindContainerComponent>(uid))
    return;
```

### Strings e identificadores

Texto legível por humanos nunca deve ser usado como identificador, nem o contrário. Em uma direção, isso significa não colocar texto legível por humanos (resultado de funções de localização) em uma chave de dicionário, comparar com `==`, etc... Na outra direção, significa coisas como "nunca mostre `Enum.ToString()` diretamente ao usuário."

Isso evita um emaranhado quando essas duas coisas inevitavelmente precisarem ser desacopladas por vários motivos, e evita ineficiência e bugs vindos da comparação de strings legíveis por humanos.

Exemplo:

```csharp
private void UpdateDisplay(Gender gender)
{
    // Isso não pode ser localizado! E a capitalização fica estranha!
    // Não faça isso!
    GenderLabel.Text = gender.ToString();

    // Isso é bom!
    GenderLabel.Text = Loc.GetString($"gender-{gender}");
}
```

#### Comparações invariantes em strings legíveis por humanos

Se você estiver fazendo algo como uma caixa de filtro/pesquisa, use comparações com `CurrentCulture` em strings legíveis por humanos. Não use culturas invariantes.

### Propriedades

No setter de uma propriedade, o valor da propriedade deve sempre se tornar literalmente o `value` recebido. Nada disso:

```csharp
public string Name
{
    get => _name;
    private set => _name = Loc.GetString(value);
}
```

### Ordene corretamente os membros de um tipo

Ao organizar o conteúdo de um tipo, você deve **sempre** colocar os campos acima de todos os outros membros de instância. Ao ler um trecho de código, a melhor forma de se familiarizar com ele é olhar para os dados que ele manipula. Se campos e outros membros estiverem misturados aleatoriamente, pode ser muito mais difícil entender o código.

Para esta regra, propriedades automáticas (por exemplo, `string FooBar { get; set; }`) são consideradas iguais a campos, pois têm um campo interno. Propriedades não automáticas (por exemplo, `string FooBar => _field.Trim();`) não têm, portanto não devem ser misturadas.

Ruim:

```csharp
class FooBar
{
    private int _field;

    public void Update() {
        _field *= 2;
        Counter += 1;
    }

    public int Counter { get; set; }
}
```

Bom:

```csharp
class FooBar
{
    private int _field;
    public int Counter { get; set; }

    public void Update() {
        _field *= 2;
        Counter += 1;
    }

}
```

## Convenções do projeto

Estas convenções são específicas do Space Station 14. Elas podem falar sobre código ou sistemas que não são relevantes para outros projetos, ou esses outros projetos podem simplesmente ter uma opinião diferente sobre estilo de código.

### Estrutura de arquivos

1. Comece com [diretivas using](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/using-directive) no topo do arquivo.

2. Todas as classes devem estar explicitamente dentro de um namespace. Use [namespaces com escopo de arquivo](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/proposals/csharp-10.0/file-scoped-namespaces), por exemplo, um único `namespace Content.Server.Atmos.EntitySystems;` antes de qualquer definição de classe, em vez de `namespace Content.Server.Atmos.EntitySystems { /* class here */ }`.

3. Sempre coloque todos os campos e propriedades automáticas antes de qualquer método na definição de uma classe.

### Métodos

#### Quebras de linha em listas de parâmetros/argumentos

Se você estiver definindo uma função e as declarações de parâmetros forem tão longas que não cabem em uma única linha, quebre-as de modo que fique **um parâmetro por linha**. É dada alguma flexibilidade para pares de parâmetros intimamente ligados, como coordenadas X/Y e ponteiro/tamanho em APIs C.

Ruim:

```csharp
public void CopyTo(ISerializationManager serializationManager, SortedDictionary<TKey, TValue> source, ref SortedDictionary<TKey, TValue> target,
    SerializationHookContext hookCtx, ISerializationContext? context = null)
```

Bom:

```csharp
public void CopyTo(
    ISerializationManager serializationManager,
    SortedDictionary<TKey, TValue> source,
    ref SortedDictionary<TKey, TValue> target,
    SerializationHookContext hookCtx,
    ISerializationContext? context = null)
```

### Constantes e CVars

Se você tem um valor específico, como um número inteiro, você deveria geralmente transformá-lo em:

- uma constante (const), se ele nunca deve ser alterado
- uma CVar, se ele deve ser configurável

Isso serve para deixar claro aos outros o que ele é. Isso é especialmente verdadeiro se o mesmo valor for usado em vários lugares, para tornar o código mais fácil de manter.

### Protótipos

#### Campos de dados de protótipos

Não faça cache de protótipos; use o prototypeManager para indexá-los quando forem necessários. Você pode armazená-los pelo ID. Ao usar campos de dados que envolvem strings de ID de protótipo, use ProtoId<T>. Por exemplo, um campo de dados para uma lista de IDs de protótipo deve usar algo como:

```csharp
[DataField]
public List<ProtoId<ExamplePrototype>> ExampleTypes = new();
```

#### Enums vs Protótipos

O uso de enums para tipos dentro do jogo é _fortemente desencorajado_.
Você deve sempre usar protótipos em vez de enums.
Exemplo: "tipos" ou "espécies" de ferramentas dentro do jogo devem usar protótipos em vez de enums.

### Recursos

#### Sons

Ao especificar campos de dados de som, use `SoundSpecifier`.
Você deve evitar definir caminhos de som diretamente e, em vez disso, usar `SoundCollectionSpecifier` sempre que possível.

:::note[Exemplo de código em C#]

```csharp
[DataField]
public SoundSpecifier Sound = new SoundCollectionSpecifier("MySoundCollection");
```

:::

:::note[Exemplo de protótipo em YAML]

```yaml
# Você pode definir uma coleção de sons assim
- type: soundCollection
  id: MySoundCollection
  files:
    - /Audio/Effects/Cargo/ping.ogg

# E usá-la assim
- type: MyComponent
  sound:
    collection: MySoundCollection
```

:::

#### Sprites e Texturas

Ao especificar campos de dados de sprite ou textura, use `SpriteSpecifier`.

:::note[Exemplo de código em C#]

```csharp
[DataField]
public SpriteSpecifier Icon = SpriteSpecifier.Invalid;
```

:::

:::note[Exemplo de protótipo em YAML]

```yaml
# Você pode especificar um arquivo de textura específico assim; /Textures/ é opcional
- type: MyComponent
  icon: /Textures/path/to/my/texture.png

# /Textures/ é opcional e será inferido automaticamente, mas certifique-se de não começar o caminho com uma barra se não especificá-lo
- type: MyComponent
  icon: path/to/my/texture.png

# Você pode especificar um sprite rsi assim
- type: MyOtherComponent
  icon:
    sprite: /Textures/path/to/my/sprite.rsi
    state: MySpriteState
```

:::

:::note[RSI meta.json]

- A ordem dos campos deve ser `version -> license -> copyright -> size -> states`.
- O JSON não deve ser minificado e deve seguir as diretrizes normais de qualidade de JSON (chaves egípcias, etc). Todos os arquivos JSON novos devem ser indentados com 4 espaços. Arquivos existentes devem ser alterados para indentação de 4 espaços se você estiver modificando-os (corrija conforme for passando). Você nunca deve usar tab para indentação.

Exemplo:

```json
{
  "version": 1,
  "license": "CC-BY-SA-3.0",
  "copyright": "Taken from tgstation at commit https://github.com/tgstation/tgstation/commit/547852588166c8e091b441e4e67169e156bb09c1",
  "size": {
    "x": 32,
    "y": 32
  },
  "states": [
    {
      "name": "icon"
    },
    {
      "name": "equipped-BACKPACK",
      "directions": 4
    },
    {
      "name": "inhand-left",
      "directions": 4
    },
    {
      "name": "inhand-right",
      "directions": 4
    }
  ]
}
```

:::

#### EntityUid em logs

Ao usar `EntityUid` em logs de administração, use o método `IEntityManager.ToPrettyString(EntityUid)`.

:::note[Exemplo de log de administração com entidades]

```csharp
// Se você estiver em um sistema de entidade...
_adminLogs.Add(LogType.MyLog, LogImpact.Medium, $"{ToPrettyString(uid)} fez alguma coisa!");

// Se você não estiver em um sistema de entidade...
_adminLogs.Add(LogType.MyLog, LogImpact.Medium, $"{entityManager.ToPrettyString(uid)} fez alguma coisa!");
```

:::

#### Entidades opcionais

Se você precisar passar entidades "opcionais" por aí, use um `EntityUid` anulável para isso.
Nunca use `EntityUid.Invalid` para indicar a ausência de um `EntityUid`; use sempre `null` e anulabilidade para termos verificações em tempo de compilação.
Por exemplo: `EntityUid? uid`

### Componentes

#### Modificadores de acesso dos dados de componentes

Todos os dados em componentes devem ser públicos.

#### Setters de propriedades em componentes

Você não pode ter setters com nenhuma lógica em propriedades. Em vez disso, crie um método de setter no seu sistema de entidade e aplique o atributo `[Friend(...)]` ao componente para que apenas esse sistema possa modificá-lo.
O seu componente pode usar propriedades com lógica no setter para _integração com ViewVariables_ (até termos um sistema melhor para isso).

#### Restrições de acesso em componentes

O atributo `[Access(...)]` permite especificar quais tipos podem ler ou modificar dados na sua classe, enquanto proíbe todos os outros tipos de modificá-la.

Os componentes devem especificar suas restrições de acesso sempre que possível, geralmente permitindo que apenas os sistemas de entidade que os envolvem modifiquem seus dados.

#### Herança de componentes compartilhados

Se um componente compartilhado for herdado por contrapartes de servidor e cliente, ele deve ser marcado como _abstract_.

### Sistemas de entidades

#### Lógica de jogo

A lógica de jogo deve _sempre_ ficar nos sistemas de entidades, não nos componentes.
Os componentes devem _apenas_ guardar dados.

#### Métodos proxy

Quando possível, tente usar os [métodos proxy](https://github.com/space-wizards/RobustToolbox/blob/master/Robust.Shared/GameObjects/EntitySystem.Proxy.cs) do `EntitySystem` em vez da propriedade `EntityManager`.

:::note[Exemplos]

```csharp
// Sem métodos proxy...
EntityManager.GetComponent<MetaDataComponent>(uid).EntityName;

// Com métodos proxy
Name(uid);

// Sem métodos proxy...
EntityManager.GetComponent<TransformComponent>(uid).Coordinates;

// Com métodos proxy
Transform(uid).Coordinates;
```

:::

#### Assinatura de métodos de API pública

Todos os métodos públicos de API de sistemas de entidade que lidam com entidades e lógica de jogo devem _sempre_ seguir uma estrutura muito específica.

Todos os `Entity<T?>` e `EntityUid` relevantes devem vir primeiro.
O `T?` em `Entity<T?>` representa o tipo de componente que você precisa da entidade.
O ponto de interrogação `?` deve estar presente no final para marcar o tipo de componente como anulável.
Em seguida, quaisquer outros argumentos que você quiser devem vir depois.

A primeira coisa que você deve fazer no corpo do seu método deve ser chamar `Resolve` para o UID da entidade e os componentes.

:::note[Exemplo]

```csharp
public void SetCount(Entity<StackComponent?> stack, int count)
{
    // Esta chamada abaixo vai definir "Comp" para a instância correta se ele for null.
    // Se todos os componentes foram resolvidos para uma instância ou eram não nulos, retorna true.
    if(!Resolve(stack, ref stack.Comp))
        return; // Se o componente não for encontrado, isso vai registrar um erro por padrão.

    // Lógica aqui!
}
```

:::

O helper `Resolve` faz algumas verificações úteis para você. Em `DEBUG`, ele verifica se a referência de componente passada (se não for nula) pertence de fato à entidade especificada.

Esse helper também registra um erro por padrão se a entidade estiver faltando qualquer um dos componentes que você tentou resolver.
Esse registro de erro pode ser desativado passando `false` ao argumento `logMissing` do helper. Você pode querer desativar o registro de erros ao resolver componentes opcionais, métodos no padrão `TryX`, etc.

Observe que o helper `Resolve` também tem sobrecargas para resolver 2, 3 ou até 4 componentes de uma vez.
Se você quiser resolver componentes de várias entidades, ou mais de 4 componentes de uma vez para uma mesma entidade, precisará fazer várias chamadas a `Resolve`.

#### Métodos de extensão

Métodos de extensão (aqueles com um `this` explícito no primeiro argumento) nunca devem ser usados em classes diretamente relacionadas à simulação -- ou seja, `EntityUid`, componentes ou sistemas de entidade. Métodos de extensão em `EntityUid` são usados em toda a base de código, porém isso é uma má prática e deve ser substituído por métodos públicos de sistemas de entidade.

#### Dependências de outros sistemas

Dentro de um sistema de entidade, prefira uma dependência de sistema em vez de resolver o sistema usando o IoCManager. Por exemplo, em vez de:

```csharp
var random = IoCManager.Resolve<IRobustRandom>();
random.Prob(0.1f);
```

Adicione uma dependência de sistema:

```csharp
[Dependency] private readonly IRobustRandom _random = default!;
_random.Prob(0.1f);
```

### Eventos

#### Eventos de método vs métodos de sistema de entidade

Eventos de método são eventos que você dispara quando quer realizar alguma ação. Exemplo:

```csharp
// Isso mudaria o dano da entidade em 10.
RaiseLocalEvent(uid, new ChangeDamageEvent(10));
```

Por outro lado, métodos de sistema de entidade são métodos que você chama em sistemas para realizar uma ação.

```csharp
// Isso mudaria o dano da entidade em 10.
EntitySystem.Get<DamageableSystem>().ChangeDamage(uid, 10);
```

Eventos de método são _proibidos_; use sempre métodos de sistema de entidade.
Há uma exceção para isso, porém.

Você pode usar eventos de método desde que estejam encapsulados por um método de sistema de entidade.
No exemplo acima, isso significaria que `DamageableSystem.ChangeDamage()` dispararia internamente o `ChangeDamageEvent`, que então seria tratado por quaisquer inscritos...

:::note
Garanta que os eventos sejam cancelados na desinscrição quando os sistemas forem desligados. Métodos proxy como `Subs.CVar()` ou `SubscribeLocalEvent` já cuidam disso. Note que você não precisa cancelar a inscrição dentro de managers, pois o ciclo de vida deles garante que, quando forem desligados, o restante do cliente/servidor também estará desligando, tornando a desinscrição desnecessária.
:::

#### Nomenclatura de eventos

- Sempre termine seus eventos com `Event`.
  Exemplo: `DamagedEvent`, `AnchorAttemptEvent`...

- Sempre nomeie o seu manipulador de eventos assim: `OnXEvent`
  Exemplo: `OnDamagedEvent`, `OnAnchorAttemptEvent`...

#### Eventos struct por referência

Eventos devem sempre ser structs, não classes, e devem sempre ser disparados por referência. Se possível, também devem ser readonly quando aplicável.
Eles também devem ter o atributo [ByRefEvent].

Na prática, isso será assim:

```cs
var ev = new MyEvent();
RaiseLocalEvent(ref ev);
```

#### Eventos de C\# vs eventos do EventBus

O EventBus deve geralmente ser usado em vez de eventos de C# quando possível. Eventos de C# podem vazar memória, especialmente quando usados com componentes que podem ser criados ou removidos a qualquer momento.

Eventos de C# devem ser usados para eventos fora da simulação, como eventos de UI.
Lembre-se, porém, de _sempre_ cancelar a inscrição neles!

#### Async vs eventos

Para coisas como DoAfter, use sempre eventos em vez de async.

Async para qualquer código de simulação de jogo deve ser evitado a todo custo, pois é geralmente virulento, não pode ser serializado (no caso de DoAfter, por exemplo) e costuma causar código desagradável.
Eventos, por outro lado, se integram bem com o restante da arquitetura do jogo e, embora não sejam tão convenientes de programar, são definitivamente muito mais leves.

### UI

#### XAML e UIs definidas em C#

Você deve sempre usar XAML em vez de UIs definidas inteiramente em código C#.
Estender UIs existentes definidas em C# é aceitável, mas elas devem ser convertidas eventualmente.

### Desempenho

#### Métodos iteradores vs retornar coleções

Sempre use [métodos iteradores](https://docs.microsoft.com/en-us/dotnet/csharp/iterators) em vez de criar uma nova coleção e retorná-la no seu método.

Tenha em mente, porém, que métodos iteradores alocam bastante memória.
Se você precisar reduzir alocações o máximo possível, use iteradores struct.

#### Classes sealed

A sua classe deve ser marcada como `abstract`, `static`, `sealed` ou `[Virtual]`. Isso evita que classes se tornem herdáveis acidentalmente quando não deveriam, e pode melhorar ligeiramente o desempenho ao acessar ou invocar membros virtuais.

Use `sealed` se a classe não deve ser herdada, `[Virtual]` para o comportamento normal do C# (isso silencia o aviso do compilador), `static` para classes que não precisam ser instanciadas, ou `abstract` se ela deve poder ser herdada mas não deve ser instanciada por si mesma.

#### Eventos em vez de atualizações

Onde possível, você deve sempre fazer o seu sistema executar código em resposta a um evento em vez de atualizar a cada tick. O seu código pode ocupar apenas 0,5% do tempo de CPU, mas quando 100 sistemas fazem isso, torna-se desnecessário.

#### Captura de variáveis

Ao usar [lambdas](https://docs.microsoft.com/en-us/dotnet/csharp/language-reference/operators/lambda-expressions) ou [funções locais](https://docs.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/local-functions), certifique-se de **evitar capturas de variáveis**.

Se você estiver adicionando um método que recebe um [delegate Func](https://docs.microsoft.com/en-us/dotnet/api/system.func-2), certifique-se de ter uma sobrecarga que **permita ao chamador passar dados personalizados** para ele.

:::note[Exemplo do que não fazer]

```csharp
void DoSomething(EntityUid otherEntity)
{
    // Isso é RUIM. Vai alocar bastante na heap.
    var predicate = (EntityUid uid)
        => uid == otherEntity;

    // Este método não nos permite passar dados personalizados,
    // então somos forçados a fazer uma captura de variável custosa.
    MethodWithPredicate(predicate);
}

void MethodWithPredicate(Func<EntityUid, bool> predicate)
{
    // Fazemos algo com o predicate aqui...
}
```

:::

:::note[Exemplo do que fazer]

```csharp
void DoSomething(EntityUid otherEntity)
{
    // Isso é bom e muito mais performático que o exemplo anterior.
    var predicate = (EntityUid uid, EntityUid otherUid)
        => uid == otherUid;

    // Passe nossos dados personalizados para este método.
    MethodWithPredicate<EntityUid>(predicate, otherEntity);
}

// Este método permite passar dados personalizados para o predicate.
void MethodWithPredicate<TState>(Func<EntityUid, TState, bool> predicate, TState state)
{
    // Fazemos algo com o predicate aqui, lembrando de passar "state" para ele...
}
```

:::

### Deltas de campo

Deltas de campo permitem enviar pela rede apenas campos específicos de um componente em vez de todo o estado. Isso é feito adicionando `fieldDeltas: true` ao atributo `AutoGenerateComponentState`:

```csharp
[RegisterComponent, NetworkedComponent, AutoGenerateComponentState(fieldDeltas: true)]
public sealed partial class MyComponent : Component
{
    [DataField, AutoNetworkedField]
    public bool IsActive;

    [DataField, AutoNetworkedField]
    public int Value;
}
```

#### Quando usar deltas de campo

Deltas de campo são ótimos quando:

- O seu componente tem campos que mudam em ritmos diferentes
- Apenas um subconjunto dos campos costuma mudar de uma vez
- Você tem vários campos sincronizados pela rede e não quer enviar todos eles toda vez

Uma boa regra geral: se você tem 3 ou mais campos e eles frequentemente mudam de forma independente, considere deltas de campo. Para componentes com apenas 1 ou 2 campos, geralmente é mais simples dispensá-los.

#### Marcando campos como dirty

Quando você altera um campo e quer sincronizar apenas aquele campo pela rede, use `DirtyField` em vez de `Dirty`:

```csharp
// Em vez disso:
comp.IsActive = true;
Dirty(uid, comp);  // Enviaria TODOS os campos sincronizados pela rede

// Faça isso:
comp.IsActive = true;
DirtyField(uid, comp, nameof(MyComponent.IsActive));  // Envia apenas IsActive
```

Para um componente com muitos campos em que normalmente apenas um ou dois mudam de cada vez, deltas de campo podem reduzir o tráfego de rede em 80-90%. Quanto mais campos você tiver, mais você se beneficiará dos deltas de campo.

Mesmo para componentes com apenas 3-4 campos, se eles mudam de forma independente (por exemplo, um campo atualiza com frequência e os outros raramente), deltas de campo ainda podem valer a pena.

Deltas de campo adicionam um pouco de sobrecarga para rastrear alterações de campos, mas isso costuma ser compensado pela economia de banda. O gerador lida automaticamente com a maior parte da complexidade da implementação.

### TimeSpans

#### Usando TimeSpans

Você deve sempre usar `TimeSpan` em vez de `float` para definir períodos estáticos de tempo, como intervalos. Loops de atualização devem comparar com `CurTime` em vez de acumular `frametime`.

#### Lidando com entidades pausadas

Ao trabalhar com campos `TimeSpan` que são modificados durante a execução (como temporizadores ou contagens regressivas), você precisa lidar corretamente com a pausa de entidades. O SS14 oferece dois mecanismos importantes para isso.

#### AutoGenerateComponentPause e AutoPausedField

Os atributos `[AutoGenerateComponentPause]` e `[AutoPausedField]` trabalham juntos para ajustar automaticamente campos `TimeSpan` quando uma entidade é despausada:

- `[AutoGenerateComponentPause]` é aplicado a uma classe de componente e gera automaticamente código para lidar com a despausa.
- `[AutoPausedField]` é aplicado a campos `TimeSpan` individuais dentro desse componente que devem ser ajustados quando a entidade é despausada.

Esses atributos devem **sempre** ser usados em propriedades `TimeSpan` de `DataField` que são modificadas por outros sistemas durante a execução, como temporizadores ou cooldowns.

:::note[Exemplo de uso]

```csharp
[RegisterComponent, AutoGenerateComponentPause]
public sealed partial class CooldownComponent : Component
{
    [DataField, AutoPausedField]
    public TimeSpan CooldownEnd;

    [DataField, AutoPausedField]
    public TimeSpan? OptionalTimer;
}
```

:::

#### TimeOffsetSerializer

O `TimeOffsetSerializer` é usado para serializar valores `TimeSpan` que são deslocados pelo tempo atual do jogo.

- Ele desloca automaticamente um `TimeSpan` pelo tempo atual do jogo durante a serialização/desserialização
- Se a entidade estiver pausada, ele usa o momento em que a entidade foi pausada como ponto de referência
- Ele evita o salvamento não intencional de deslocamentos de tempo em mapas durante o mapping (protótipos sempre são serializados como zero)

Assim como `AutoPausedField`, o `TimeOffsetSerializer` deve sempre ser usado em campos `TimeSpan` modificados em tempo de execução que representam tempos absolutos em vez de durações.

:::note[Exemplo de uso]

```csharp
[DataField(customTypeSerializer: typeof(TimeOffsetSerializer))]
public TimeSpan NextActivationTime;
```

:::

### Nomenclatura

#### Tipos compartilhados

Tipos só devem ter o prefixo `Client` e `Server` se estiverem nos assemblies de cliente/servidor.

Exemplo:

- Se `FooComponent` existe apenas no compartilhado, ele não precisa de prefixo.
- Se `BarComponent` existe no compartilhado, no servidor e no cliente, os tipos de cliente/servidor devem ter os prefixos: `ClientBarComponent` / `ServerBarComponent`.

### Física

#### Ancoragem

Sempre use a ancoragem do `TransformComponent` pelos métodos do sistema.
Você pode usar a ancoragem de corpo estático do `PhysicsComponent`, mas _apenas_ se souber o que está fazendo e conseguir defender a sua escolha em vez da ancoragem por transform.

### Convenções de YAML

- Todo `- type` de componente deve ficar junto, sem linhas em branco separando-os
- Separe protótipos com uma linha em branco.
- Os campos `name:` e `description:` nunca devem ter aspas, a menos que a pontuação no nome/descrição exija o uso delas; nesse caso, use ''. Por exemplo:

```yaml
  name: 'Spessman's Smokes packet'
  description: 'A label on the packaging reads, 'Wouldn't a slow death make a change?''
```

- Não especifique texturas em protótipos abstratos/pais.
- Você deve declarar o primeiro bloco do protótipo nesta ordem: `type` > `abstract` > `parent` > `id` > `categories` > `name` > `suffix` > `description` > `components.`
- Use listas inline para categorias e listas normais para todo o resto:
  ```yaml
  - type: entity
    parent: [PartHuman, BaseHead] # Lista inline
    id: Headhuman
    components:
      - type: Tag
        tags: # Lista normal
          - Head
  ```
- Novos componentes não devem ter indentação quando adicionados à seção `components:`.
  Assim
  ```yaml
  components:
    - type: Sprite
      state:
  ```
  Não assim
  ```yaml
  components:
    - type: Sprite
      state:
  ```
- A mesma regra vale para qualquer outra lista ou dicionário, por exemplo:
  ```yaml
  - type: Tag
    tags:
      - HighRiskItem # Indentação correta

  - type: Tag
    tags:
      - HighRiskItem # Indentação errada
  ```
- Quando fizer sentido, coloque componentes mais generalizados/da engine perto do topo da lista de componentes e componentes mais específicos perto do final da lista. Por exemplo,
  ```yaml
  components:
    - type: Sprite # Específico da engine
    - type: Physics
    - type: Anchorable # Conteúdo, mas generalizado
    - type: Emitter # Um componente para um tipo específico de item
  ```

#### YAML e nomenclatura de campos de dados

`PascalCase` é usado para IDs e nomes de componentes.
Todo o resto, até nomes de tipo de protótipo, usa `camelCase`.
`prefix.Something` NUNCA deve ser usado para IDs.

#### Entidades

Garanta que você estruture entidades com componentes da seguinte forma, para facilitar a leitura do YAML:

```yaml
- type: entity
  abstract: true # remova esta linha se não for abstrato
  parent: <nomeDoPai>
  id:
  name:
  components:
  <resto do arquivo>
```

##### Sufixos de protótipos de entidade

Use `suffix` em protótipos; é um sufixo que aparece apenas no menu de spawn e permite distinguir o que cada protótipo é, sem modificar o nome real do protótipo. Você pode usá-lo assim:
![Sufixos de protótipos de entidade no YAML](../../../../assets/entity-prototype-suffixes-1.png)

E isso resulta em:
![Sufixos de protótipos de entidade no menu de spawn](../../../../assets/entity-prototype-suffixes-2.png)

### Localização

Toda string exibida ao jogador precisa ser localizada.

#### Nomenclatura de IDs de localização

- IDs de localização são sempre `kebab-case` e nunca devem conter letras maiúsculas.
- IDs de localização devem ser o mais específicos possível, para evitar colisão com outros IDs.
  Assim
  ```ftl
  antag-traitor-user-was-traitor-message = ...
  ```
  Não assim
  ```ftl
  traitor-message = ...
  ```

### Dentro ou fora da simulação

:::caution
Esta convenção é _muito_ mal aplicada pela nossa base de código atual. Tenha isso em mente se você encontrar algo que pareça violá-la.
:::

De modo geral, todo código no jogo deve ser separado com base em se ele está _dentro_ da "simulação" ou _fora_ dela. A "simulação" é um termo abrangente que basicamente significa "o conteúdo do jogo em si".

Por exemplo, as seguintes coisas estão "dentro" da simulação:

- Basicamente tudo relacionado a entidades: interações, física, atmos, etc.
- Chat IC
- Estado da rodada (lobby, em jogo, pós-jogo)

Os seguintes exemplos estão "fora" da simulação:

- Chat OOC
- Adminhelp
- Votações de administradores
- Basicamente qualquer coisa que fale com um serviço externo, como o banco de dados ou um webhook do Discord

Sempre precisamos de pontos no código onde esses dois lados da base de código trocam dados. (Por exemplo, a conexão de um jogador é inicialmente tratada fora da simulação, mas a simulação precisa ser notificada de novos jogadores para gerá-los de alguma forma.) Como exatamente isso deve ser feito depende de cada caso, e pode dar trabalho fazer direito, mas é de vital importância para a arquitetura do código.

Um experimento mental para pensar nisso é "esta lógica deveria parar de funcionar se o jogo fosse pausado por um administrador?" Se tal botão de pausa existisse, gostaríamos de parar completamente a lógica do jogo (o tempo não avançaria, ninguém poderia se mover, etc), mas ainda gostaríamos que as pessoas pudessem se conectar ao servidor, conversar no chat OOC, perguntar a um administrador _por que_ o jogo ainda está pausado, e assim por diante.

:::note
O servidor de jogo já pausa automaticamente assim quando não há jogadores online, para economizar recursos. Isso não é puramente teórico! Mas talvez seja difícil de observar no momento.
:::

O tempo dentro da simulação pode acelerar ou desacelerar em relação ao "tempo real", dependendo das configurações do servidor ou de problemas de desempenho. No cliente, a simulação está constantemente realizando viagens no tempo como parte da predição de rede. A simulação não _existe_ de fato no cliente até que ele se conecte a um servidor!

Aqui estão algumas das diferenças entre como código dentro e fora da simulação deve ser escrito:

| Coisa que você quer fazer               | dentro da simulação         | fora da simulação                                                                                      |
| --------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------ |
| "Lugar padrão" para código singleton.   | Crie um `EntitySystem`      | Use um manager: crie uma nova classe, registre-a no IoC e chame-a a partir do `EntryPoint` ou similar. |
| Verificar tempo decorrido               | `IGameTiming.CurTime`       | `IGameTiming.RealTime`, `(R)Stopwatch`, `DateTime`, etc.                                               |
| Enviar mensagens de rede personalizadas | Eventos de entidade em rede | `NetMessage` personalizada                                                                             |
