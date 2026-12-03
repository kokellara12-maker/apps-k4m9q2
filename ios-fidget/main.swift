import UIKit
import WebKit

/// Recibe mensajes de la web ("tick", "soft", "med"...) y dispara el motor háptico real del iPhone.
final class Haptic: NSObject, WKScriptMessageHandler {
    private let sel = UISelectionFeedbackGenerator()
    private let soft = UIImpactFeedbackGenerator(style: .soft)
    private let light = UIImpactFeedbackGenerator(style: .light)
    private let medium = UIImpactFeedbackGenerator(style: .medium)
    private let heavy = UIImpactFeedbackGenerator(style: .heavy)
    private let rigid = UIImpactFeedbackGenerator(style: .rigid)
    private let note = UINotificationFeedbackGenerator()

    override init() {
        super.init()
        let all: [UIFeedbackGenerator] = [sel, soft, light, medium, heavy, rigid, note]
        all.forEach { $0.prepare() }
    }

    private func hit(_ g: UIImpactFeedbackGenerator, _ i: CGFloat = 1) {
        g.impactOccurred(intensity: i)
        g.prepare()
    }

    func userContentController(_ uc: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let k = message.body as? String else { return }
        switch k {
        case "tick":  sel.selectionChanged(); sel.prepare()
        case "click": hit(rigid, 0.6)
        case "soft":  hit(soft)
        case "med":   hit(medium)
        case "pop":   hit(rigid)
        case "heavy": hit(heavy)
        case "thud":  hit(heavy)
        case "ok":    note.notificationOccurred(.success); note.prepare()
        default:      hit(light)
        }
    }
}

final class VC: UIViewController {
    var web: WKWebView!

    override func loadView() {
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(Haptic(), name: "haptic")
        cfg.allowsInlineMediaPlayback = true
        web = WKWebView(frame: .zero, configuration: cfg)
        let bg = UIColor(red: 4/255, green: 6/255, blue: 11/255, alpha: 1)
        web.isOpaque = false
        web.backgroundColor = bg
        web.scrollView.backgroundColor = bg
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        if let u = Bundle.main.url(forResource: "fidget", withExtension: "html") {
            web.loadFileURL(u, allowingReadAccessTo: u.deletingLastPathComponent())
        }
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
}

final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = VC()
        window?.makeKeyAndVisible()
        return true
    }
}

UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(AppDelegate.self))
