import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { formatMoney, optimizeSettlement } from "../utils/calculations";
import "../styles/original-landing.css";

function Landing() {
    const { isAuthenticated } = useAuth();
    const destination = isAuthenticated ? "/dashboard" : "/login";
    const [menuOpen, setMenuOpen] = useState(false);
    const [amounts, setAmounts] = useState(["900", "0", "0"]);
    const [total, setTotal] = useState(90000);
    const [share, setShare] = useState(30000);
    const [error, setError] = useState("");
    const [payments, setPayments] = useState([
        { from: "Blake", to: "Alex", amount: 300 },
        { from: "Casey", to: "Alex", amount: 300 }
    ]);

    function changeAmount(index, value) {
        const updated = [...amounts];
        updated[index] = value;
        setAmounts(updated);
    }

    function calculateDemo() {
        const names = ["Alex", "Blake", "Casey"];
        let sum = 0;
        for (const value of amounts) {
            if (value.trim() === "" || !/^\d+(\.\d{1,2})?$/.test(value) || Number(value) > 10000000) {
                setError("Enter a valid amount between ₹0 and ₹1,00,00,000.");
                return;
            }
            sum += Math.round(Number(value) * 100);
        }
        const balances = {};
        const base = Math.floor(sum / 3);
        const remainder = sum % 3;
        for (let i = 0; i < names.length; i++) {
            const memberShare = base + (i < remainder ? 1 : 0);
            balances[names[i]] = Math.round(Number(amounts[i]) * 100) - memberShare;
        }
        setTotal(sum);
        setShare(sum / 3);
        setPayments(optimizeSettlement(balances));
        setError("");
    }

    return (
        <div className="original-landing">


            <header className="site-header">
                <nav className="navbar container" aria-label="Main navigation">
                    <Link className="brand" aria-label="FairShare home" to="/">
                        <span className="brand-icon">F</span>
                        <span>Fair<span className="brand-green">Share</span></span>
                    </Link>
                    <div id="navLinks" className={menuOpen ? "nav-links nav-links-open" : "nav-links"}>
                        <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
                        <a href="#live-demo" onClick={() => setMenuOpen(false)}>Try the demo</a>
                        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
                        <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
                    </div>
                    <button className="mobile-menu-toggle" id="mobileMenuToggle" type="button" aria-controls="navLinks" aria-label="Open navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
                        <span></span><span></span><span></span>
                    </button>
                    <Link className="button button-small header-cta" to={destination}>
                        Open FairShare <span aria-hidden="true">↗</span>
                    </Link>
                </nav>
            </header>
            <main>

                <section className="hero container">
                    <div className="hero-copy">
                        <div className="eyebrow">
                            <span className="status-dot"></span>
                            SMARTER GROUP EXPENSES
                        </div>
                        <h1>
                            Good times together.
                            <span>Fair expenses, always.</span>
                        </h1>
                        <p className="hero-description">
                            From weekend trips to everyday bills, FairShare helps
                            your group split expenses, understand balances and
                            settle up without the awkward calculations.
                        </p>
                        <div className="hero-actions">
                            <Link className="button" to={destination}>
                                Get started <span aria-hidden="true">→</span>
                            </Link>
                            <a className="text-button" href="#how-it-works" onClick={() => setMenuOpen(false)}>
                                See how it works <span aria-hidden="true">↓</span>
                            </a>
                        </div>
                        <div className="trust-note">
                            <span className="trust-check">✓</span>
                            <span>Clear splits. Organized balances. Simpler settlements.</span>
                        </div>
                    </div>

                    <div className="hero-visual">
                        <div className="visual-glow"></div>
                        <div className="floating-note note-top">
                            <span className="note-icon">✓</span>
                            <span>
                                <strong>Split calculated</strong>
                                <small>Everyone's share is clear</small>
                            </span>
                        </div>
                        <div className="dashboard-preview">
                            <div className="preview-topbar">
                                <div className="window-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                                <span className="preview-label">FAIRSHARE / OVERVIEW</span>
                                <span className="preview-avatar">S</span>
                            </div>
                            <div className="preview-content">
                                <div className="preview-heading">
                                    <div>
                                        <span className="preview-muted">YOUR GROUP</span>
                                        <h3>Weekend getaway</h3>
                                    </div>
                                    <span className="group-badge">3 members</span>
                                </div>
                                <div className="preview-stat">
                                    <div>
                                        <span className="preview-muted">Total expenses</span>
                                        <h2>₹3,000.00</h2>
                                    </div>
                                    <span className="stat-icon">₹</span>
                                </div>
                                <div className="preview-section-heading">
                                    <strong>Group balances</strong>
                                    <span>Example data</span>
                                </div>
                                <div className="balance-row">
                                    <div className="member-info">
                                        <span className="member-avatar avatar-one">A</span>
                                        <span>
                                            <strong>Alex</strong>
                                            <small>Gets back</small>
                                        </span>
                                    </div>
                                    <strong className="positive">+₹1,000</strong>
                                </div>
                                <div className="balance-row">
                                    <div className="member-info">
                                        <span className="member-avatar avatar-two">B</span>
                                        <span>
                                            <strong>Blake</strong>
                                            <small>Owes the group</small>
                                        </span>
                                    </div>
                                    <strong className="negative">−₹500</strong>
                                </div>
                                <div className="balance-row">
                                    <div className="member-info">
                                        <span className="member-avatar avatar-three">C</span>
                                        <span>
                                            <strong>Casey</strong>
                                            <small>Owes the group</small>
                                        </span>
                                    </div>
                                    <strong className="negative">−₹500</strong>
                                </div>
                                <div className="preview-settlement">
                                    <div className="settlement-icon">↗</div>
                                    <div>
                                        <strong>Settlement made simple</strong>
                                        <small>Find a practical way to clear balances.</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="floating-note note-bottom">
                            <span className="note-icon note-icon-light">↔</span>
                            <span>
                                <strong>Fewer transfers</strong>
                                <small>Less payment confusion</small>
                            </span>
                        </div>
                    </div>
                </section>

                <section className="feature-strip">
                    <div className="container feature-strip-inner">
                        <div>
                            <span className="strip-icon">↗</span>
                            <span>Track shared expenses</span>
                        </div>
                        <div>
                            <span className="strip-icon">÷</span>
                            <span>Split bills fairly</span>
                        </div>
                        <div>
                            <span className="strip-icon">⇄</span>
                            <span>Simplify settlements</span>
                        </div>
                        <div>
                            <span className="strip-icon">✓</span>
                            <span>Keep payment history</span>
                        </div>
                    </div>
                </section>

                <section className="section container" id="features">
                    <div className="section-heading">
                        <span className="section-kicker">BUILT FOR SHARED MOMENTS</span>
                        <h2>Money matters, <span>made simpler.</span></h2>
                        <p>
                            Everything your group needs to keep shared spending
                            understandable and organized.
                        </p>
                    </div>
                    <div className="feature-grid">
                        <article className="feature-card">
                            <div className="feature-icon icon-green">↗</div>
                            <h3>Shared expense tracking</h3>
                            <p>
                                Record group expenses and keep a clear history of
                                who paid and how each expense was split.
                            </p>
                            <Link to={destination}>Explore FairShare →</Link>
                        </article>
                        <article className="feature-card">
                            <div className="feature-icon icon-mint">÷</div>
                            <h3>Flexible bill splitting</h3>
                            <p>
                                Divide expenses equally or use custom amounts
                                and percentages when everyone's share differs.
                            </p>
                            <Link to={destination}>Split an expense →</Link>
                        </article>
                        <article className="feature-card">
                            <div className="feature-icon icon-gold">⇄</div>
                            <h3>Optimized settlements</h3>
                            <p>
                                See who owes whom and generate a practical
                                settlement plan to reduce unnecessary transfers.
                            </p>
                            <Link to={destination}>View settlements →</Link>
                        </article>
                    </div>
                </section>

                <section className="live-demo" id="live-demo">
                    <div className="demo-container">
                        <div className="demo-intro">
                            <span className="demo-eyebrow">✦ TRY IT YOURSELF</span>
                            <h2>Split the bill.<br /><span>Skip the awkward math.</span></h2>
                            <p>Enter what everyone paid and see how FairShare works out who owes whom.</p>
                        </div>
                        <div className="demo-panel">
                            <div className="demo-panel-header">
                                <div>
                                    <span className="demo-label">SAMPLE GROUP</span>
                                    <h3>Weekend Getaway</h3>
                                </div>
                                <span className="demo-live-badge">
                                    <span className="demo-live-dot"></span>
                                    Interactive demo
                                </span>
                            </div>
                            <div className="demo-people">
                                <div className="demo-person">
                                    <div className="demo-avatar avatar-a">A</div>
                                    <label htmlFor="demo-alex">Alex <small>Paid (₹)</small></label>
                                    <input id="demo-alex" type="number" min="0" max="10000000" step="0.01" inputMode="decimal" value={amounts[0]} onChange={(e) => changeAmount(0, e.target.value)} />
                                </div>
                                <div className="demo-person">
                                    <div className="demo-avatar avatar-b">B</div>
                                    <label htmlFor="demo-blake">Blake <small>Paid (₹)</small></label>
                                    <input id="demo-blake" type="number" min="0" max="10000000" step="0.01" inputMode="decimal" value={amounts[1]} onChange={(e) => changeAmount(1, e.target.value)} />
                                </div>
                                <div className="demo-person">
                                    <div className="demo-avatar avatar-c">C</div>
                                    <label htmlFor="demo-casey">Casey <small>Paid (₹)</small></label>
                                    <input id="demo-casey" type="number" min="0" max="10000000" step="0.01" inputMode="decimal" value={amounts[2]} onChange={(e) => changeAmount(2, e.target.value)} />
                                </div>
                            </div>
                            <div className="demo-total-row">
                                <span>Total expenses</span>
                                <strong id="demo-total">{formatMoney(total / 100)}</strong>
                            </div>
                            <button type="button" className="demo-calculate-btn" id="demo-calculate" onClick={calculateDemo}>
                                Calculate settlement <span>→</span>
                            </button>
                            <p className="demo-error" id="demo-error" role="alert" aria-live="polite">{error}</p>
                            <div className="demo-results" id="demo-results" aria-live="polite">
                                <div className="demo-result-heading">
                                    <div>
                                        <span className="demo-label">YOUR SETTLEMENT PLAN</span>
                                        <h3>Here's how to settle up</h3>
                                    </div>
                                    <span className="demo-check-icon">✓</span>
                                </div>
                                <div className="demo-share-row">
                                    <span>Equal share per person</span>
                                    <strong id="demo-share">{formatMoney(share / 100)}</strong>
                                </div>
                                <div className="demo-payment-list" id="demo-payments">{payments.length === 0 ? <div className="demo-no-payment">Everyone is already balanced. No transfers are needed!</div> : payments.map((payment, index) => <div className="demo-payment" key={index}><div className="demo-payment-info"><span className="demo-payment-arrow">→</span><div className="demo-payment-names"><div>{payment.from} pays {payment.to}</div><small>Suggested transfer</small></div></div><strong className="demo-payment-amount">{formatMoney(payment.amount)}</strong></div>)}</div>
                                <p className="demo-footnote" id="demo-footnote">
                                    Sample calculations only. No real payments are made.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>


                <section className="how-section" id="how-it-works">
                    <div className="container how-layout">
                        <div className="how-copy">
                            <span className="section-kicker">THREE SIMPLE STEPS</span>
                            <h2>From shared spending to <span>settled balances.</span></h2>
                            <p>
                                Keep the group organized from the first expense
                                to the final payment.
                            </p>
                            <Link className="button" to={destination}>
                                Start with FairShare <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                        <div className="steps">
                            <article className="step">
                                <span className="step-number">01</span>
                                <div>
                                    <h3>Create a group</h3>
                                    <p>Bring your friends or group members together.</p>
                                </div>
                            </article>
                            <article className="step">
                                <span className="step-number">02</span>
                                <div>
                                    <h3>Add and split expenses</h3>
                                    <p>Record who paid and calculate each person's share.</p>
                                </div>
                            </article>
                            <article className="step">
                                <span className="step-number">03</span>
                                <div>
                                    <h3>Settle up</h3>
                                    <p>Check balances, record payments and review history.</p>
                                </div>
                            </article>
                        </div>
                    </div>
                </section>

                <section className="closing-section container" id="about">
                    <div className="closing-card">
                        <div className="closing-decoration decoration-one"></div>
                        <div className="closing-decoration decoration-two"></div>
                        <span className="section-kicker">MEET FAIRSHARE</span>
                        <h2>Keep the memories.<br />Leave the money confusion behind.</h2>
                        <p>
                            Make group expenses easier to understand, one shared
                            bill at a time.
                        </p>
                        <Link className="button button-white" to={destination}>
                            Open FairShare <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </section>
            </main>

            <footer className="site-footer">
                <div className="container footer-inner">
                    <Link className="brand footer-brand" to="/">
                        <span className="brand-icon">F</span>
                        <span>Fair<span className="brand-green">Share</span></span>
                    </Link>
                    <p>
                        A student-built project for simpler shared expenses.
                    </p>
                    <span className="footer-copy">
                        © <span id="year">{new Date().getFullYear()}</span> FairShare
                    </span>
                </div>
            </footer>



        </div>
    );
}
export default Landing;
