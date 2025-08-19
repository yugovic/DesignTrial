from pytube import Channel
import time

# 桜井政博氏のYouTubeチャンネルのURL（再生リストページ）
# ChannelオブジェクトはチャンネルURLのルート(/@ユーザー名)でも動作しますが、
# /playlists や /videos を指定しても正しくチャンネルを認識します。
CHANNEL_URL = 'https://www.youtube.com/@sora_sakurai_jp/playlists'

print(f"チャンネルURLから再生リストの情報を取得します: {CHANNEL_URL}")

try:
    # Channelオブジェクトを作成
    c = Channel(CHANNEL_URL)

    print(f"チャンネル名: {c.channel_name}")
    print("--------------------------------------------------")

    if not c.playlists:
        print("このチャンネルには再生リストが見つかりませんでした。")
    else:
        # チャンネル内のすべての再生リストをループ
        for i, playlist in enumerate(c.playlists):
            print(f"【再生リスト {i+1}: {playlist.title}】")
            
            if not playlist.video_urls:
                print("  => この再生リストには動画がありません。")
            else:
                # 再生リスト内のすべての動画URLをループ
                for video_url in playlist.video_urls:
                    print(f"  {video_url}")
            
            print("-" * 20)
            # APIへの過度なリクエストを防ぐために少し待機
            time.sleep(1) 

    print("--------------------------------------------------")
    print("すべての再生リストのURL取得が完了しました。")

except Exception as e:
    print(f"エラーが発生しました: {e}")
    print("YouTubeの仕様変更やネットワークの問題により、情報を取得できない場合があります。")
    print("ライブラリを最新版に更新してみてください: pip install --upgrade pytube")

