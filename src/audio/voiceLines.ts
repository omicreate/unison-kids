// 絵本読み聞かせ風の短いひらがなボイス一覧（同音異義を避け、一意に読める短いフレーズのみ）
// scripts/build-voice.mjs がここを読んで public/voice/*.mp3 を事前生成する。

export const VOICE_PHRASES = {
  welcome: 'きょうは どの おもちゃで あそぶ？',
  otodamaStart: 'ボールを ぷにぷに してみよう！',
  otodamaPump: 'くうきが ぷっくり はいったよ！',
  otodamaHappy: 'いい おとだね。ぽよんって はずむよ！',
  kagoStart: 'おなじ いろの かごへ ぽんって いれよう',
  kagoFive: 'ごこ そろったね。おかたづけ じょうず！',
  kagoDone: 'じゅっこ ぜんぶ あつまったね。すごいよ！',
  manekkoWatch: 'よく みて きいてね',
  manekkoTurn: 'こんどは きみの ばんだよ！',
  manekkoGood: 'ばっちり！ おなじ おとだね',
  manekkoDone: 'おとまね ラリー クリアしたね！',
  oyakoStart: 'いっしょに なんかい つづくかな？',
  oyakoFive: 'ごかい つづいたね。ハイタッチしよう！',
  oyakoTen: 'じゅっかい つづいたね。なかよしだね！',
  stampNew: 'あたらしい スタンプが ふえたよ！',
  bedtimeYawn: 'ふわぁ、もう ねむたく なってきたよ。おふとん かけてね',
  bedtimeGoodnight: 'おやすみなさい。また あした あそぼうね',
} as const

export type VoicePhraseKey = keyof typeof VOICE_PHRASES

export function allVoiceLines(): { key: VoicePhraseKey; text: string }[] {
  return (Object.entries(VOICE_PHRASES) as [VoicePhraseKey, string][]).map(([key, text]) => ({ key, text }))
}
